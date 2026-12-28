<?php

namespace App\Http\Controllers;

use App\Models\Aktivitas;
use App\Services\LaporanService;
use App\Support\CsvSanitizer;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class LaporanController extends Controller
{
    public function __construct(private readonly LaporanService $laporan)
    {
    }

    public function index(Request $request): Response
    {
        $filters = LaporanService::normalizeFilters($request->only('jenis', 'jurusan', 'disabilitas', 'status', 'kondisi_ipk', 'tahun', 'angkatan', 'status_pekerjaan'));
        $jenis = $filters['jenis'] ?? null;

        return Inertia::render('Admin/Laporan/Index', [
            'jenis' => $jenis,
            'jenisList' => LaporanService::jenisList(),
            'jurusan' => $this->laporan->jurusanOptions(),
            'data' => $jenis && in_array($jenis, LaporanService::jenisList(), true) ? $this->laporan->paginate($jenis, $filters) : null,
            'filters' => $filters,
        ]);
    }

    public function export(Request $request)
    {
        $filters = LaporanService::normalizeFilters($request->only('jenis', 'jurusan', 'disabilitas', 'status', 'kondisi_ipk', 'tahun', 'angkatan', 'status_pekerjaan'));
        $jenis = $filters['jenis'] ?? 'mahasiswa';
        abort_unless(in_array($jenis, LaporanService::jenisList(), true), 404);

        $format = strtolower(trim($request->input('format', 'excel')));
        $export = $this->laporan->exportRows($jenis, $filters);

        Aktivitas::create(['user_id' => $request->user()->idUser, 'aktivitas' => 'Mengunduh '.$export['judul'].' ('.strtoupper($format).')']);

        if ($format === 'pdf') {
            [$judul, $html] = $this->laporan->exportHtml($jenis, $filters);

            return Pdf::loadHtml($html)->setPaper('a4', 'portrait')->download('laporan_'.$jenis.'.pdf');
        }

        // Export Native Excel (.xlsx) dengan PhpSpreadsheet agar NIM tidak berubah jadi scientific notation (2.21012E+11)
        if ($format === 'excel' || $format === 'xlsx') {
            $spreadsheet = new \PhpOffice\PhpSpreadsheet\Spreadsheet();
            $sheet = $spreadsheet->getActiveSheet();
            $sheet->setTitle(substr($export['judul'], 0, 30));

            // Kop Judul Laporan di Sheet Excel
            $sheet->setCellValue('A1', 'UNIVERSITAS PAMULANG - LEMBAGA LAYANAN DISABILITAS (LLD)');
            $sheet->getStyle('A1')->getFont()->setBold(true)->setSize(14)->getColor()->setRGB('1E3A8A');
            $sheet->setCellValue('A2', strtoupper($export['judul']));
            $sheet->getStyle('A2')->getFont()->setBold(true)->setSize(12)->getColor()->setRGB('0284C7');
            $sheet->setCellValue('A3', 'Dicetak secara resmi pada: ' . date('d/m/Y H:i:s') . ' WIB melalui Portal NADI');
            $sheet->getStyle('A3')->getFont()->setItalic(true)->setSize(9)->getColor()->setRGB('64748B');

            // Header Tabel di Baris 5
            $startRow = 5;
            $colIdx = 1;
            foreach ($export['header'] as $headerText) {
                $colLetter = \PhpOffice\PhpSpreadsheet\Cell\Coordinate::stringFromColumnIndex($colIdx);
                $sheet->setCellValue($colLetter . $startRow, $headerText);
                $sheet->getStyle($colLetter . $startRow)->getFont()->setBold(true)->getColor()->setRGB('FFFFFF');
                $sheet->getStyle($colLetter . $startRow)->getFill()
                    ->setFillType(\PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID)
                    ->getStartColor()->setRGB('1E3A8A');
                $sheet->getStyle($colLetter . $startRow)->getAlignment()
                    ->setHorizontal(\PhpOffice\PhpSpreadsheet\Style\Alignment::HORIZONTAL_CENTER)
                    ->setVertical(\PhpOffice\PhpSpreadsheet\Style\Alignment::VERTICAL_CENTER);
                $colIdx++;
            }
            $sheet->getRowDimension($startRow)->setRowHeight(26);

            // Baris Data
            $currentRow = $startRow + 1;
            foreach ($export['rows'] as $row) {
                $colIdx = 1;
                foreach ($row as $val) {
                    $colLetter = \PhpOffice\PhpSpreadsheet\Cell\Coordinate::stringFromColumnIndex($colIdx);
                    $strVal = (string) ($val ?? '');

                    // Kolom NIM (digit panjang >= 8) DIKUNCI sebagai STRING agar Excel TIDAK ubah ke Scientific (2.21012E+11)
                    if (preg_match('/^\d{8,}$/', $strVal) || $colIdx === 2) {
                        $sheet->setCellValueExplicit($colLetter . $currentRow, $strVal, \PhpOffice\PhpSpreadsheet\Cell\DataType::TYPE_STRING);
                        $sheet->getStyle($colLetter . $currentRow)->getAlignment()->setHorizontal(\PhpOffice\PhpSpreadsheet\Style\Alignment::HORIZONTAL_LEFT);
                    } else {
                        $sheet->setCellValue($colLetter . $currentRow, $strVal);
                        if ($colIdx === 1) {
                            $sheet->getStyle($colLetter . $currentRow)->getAlignment()->setHorizontal(\PhpOffice\PhpSpreadsheet\Style\Alignment::HORIZONTAL_CENTER);
                        }
                    }
                    $colIdx++;
                }
                $currentRow++;
            }

            // Auto-fit Lebar Kolom
            $totalCols = count($export['header']);
            for ($c = 1; $c <= $totalCols; $c++) {
                $colLetter = \PhpOffice\PhpSpreadsheet\Cell\Coordinate::stringFromColumnIndex($c);
                $sheet->getColumnDimension($colLetter)->setAutoSize(true);
            }

            $filename = 'laporan_' . $jenis . '_' . date('Ymd_His') . '.xlsx';

            return response()->streamDownload(function () use ($spreadsheet) {
                $writer = new \PhpOffice\PhpSpreadsheet\Writer\Xlsx($spreadsheet);
                $writer->save('php://output');
            }, $filename, [
                'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                'Content-Disposition' => 'attachment; filename="' . $filename . '"',
                'Cache-Control' => 'max-age=0',
            ]);
        }

        $filename = 'laporan_'.$jenis.'_'.date('Ymd_His').'.csv';

        return response()->streamDownload(function () use ($export) {
            $out = fopen('php://output', 'w');
            fprintf($out, chr(0xEF).chr(0xBB).chr(0xBF));
            fputcsv($out, $export['header']);
            foreach ($export['rows'] as $row) {
                // Di CSV format text formula ="123456" agar Excel tidak merubah ke scientific
                $formattedRow = array_map(function ($c) {
                    $s = (string) ($c ?? '');
                    if (preg_match('/^\d{8,}$/', $s)) {
                        return '="'.$s.'"';
                    }

                    return CsvSanitizer::cell($s, '');
                }, $row);
                fputcsv($out, $formattedRow);
            }
            fclose($out);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="'.$filename.'"',
        ]);
    }
}
