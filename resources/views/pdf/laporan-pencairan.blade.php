@php
    $kop = \App\Services\LaporanService::getKopLogos();
    $logoUnpam = $kop['logoUnpam'] ?? null;
    $logoLld = $kop['logoLld'] ?? null;
    $tanggalCetak = now()->locale('id')->isoFormat('D MMMM Y');
@endphp
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Laporan Pencairan Uang Beasiswa &amp; Dana Pelatihan - LLD UNPAM</title>
    <style>
        @page {
            size: A4 landscape;
            margin: 12mm 14mm 12mm 14mm;
        }
        body {
            font-family: Arial, Helvetica, sans-serif;
            font-size: 9.5pt;
            color: #1e293b;
            line-height: 1.35;
            margin: 0;
        }
        .kop-table { width: 100%; border-collapse: collapse; margin-bottom: 6px; }
        .kop-yayasan { font-size: 9pt; font-weight: bold; color: #1e3a8a; text-transform: uppercase; letter-spacing: 0.5px; }
        .kop-universitas { font-size: 13pt; font-weight: bold; color: #1e3a8a; text-transform: uppercase; margin: 1px 0; }
        .kop-lembaga { font-size: 10.5pt; font-weight: bold; color: #0f172a; text-transform: uppercase; margin-bottom: 2px; }
        .kop-alamat { font-size: 8pt; color: #475569; }
        .kop-line { border-top: 2px solid #0f172a; border-bottom: 1px solid #0f172a; height: 2px; margin: 6px 0 12px 0; }
        .doc-title { text-align: center; margin-bottom: 12px; }
        .doc-title h2 { font-size: 12pt; margin: 0 0 3px 0; text-transform: uppercase; color: #0f172a; }
        .doc-title p { font-size: 8.5pt; color: #475569; margin: 0; }
        .summary-table { width: 100%; border-collapse: collapse; margin-bottom: 12px; }
        .summary-table td {
            width: 25%;
            border: 1px solid #cbd5e1;
            background: #f8fafc;
            padding: 8px 10px;
            vertical-align: top;
        }
        .sum-label { font-size: 7.5pt; text-transform: uppercase; color: #64748b; font-weight: bold; display: block; margin-bottom: 2px; }
        .sum-val { font-size: 11pt; font-weight: bold; color: #0f172a; }
        table.data-table { width: 100%; border-collapse: collapse; margin-top: 6px; }
        table.data-table th {
            background: #1e3a8a;
            color: #ffffff;
            font-size: 8.5pt;
            text-align: left;
            padding: 7px 8px;
            border: 1px solid #1e3a8a;
        }
        table.data-table td {
            padding: 6px 8px;
            border: 1px solid #cbd5e1;
            font-size: 8.5pt;
            vertical-align: top;
        }
        table.data-table tr:nth-child(even) td { background: #f8fafc; }
        .text-right { text-align: right; }
        .text-center { text-align: center; }
        .badge { display: inline-block; padding: 2px 6px; border-radius: 4px; font-size: 7.5pt; font-weight: bold; }
        .badge-ok { background: #dcfce7; color: #166534; }
        .badge-wait { background: #fef3c7; color: #92400e; }
        .badge-rej { background: #fee2e2; color: #991b1b; }
        .ttd-wrap { width: 100%; margin-top: 18px; }
        .ttd-box { float: right; width: 240px; text-align: center; font-size: 9pt; }
    </style>
</head>
<body>
    <table class="kop-table">
        <tr>
            <td style="width: 72px; text-align: left; vertical-align: middle;">
                @if ($logoUnpam)
                    <img src="{{ $logoUnpam }}" alt="UNPAM" style="height: 58px; width: auto;">
                @endif
            </td>
            <td style="text-align: center; vertical-align: middle;">
                <div class="kop-yayasan">YAYASAN SASMITA JAYA</div>
                <div class="kop-universitas">UNIVERSITAS PAMULANG</div>
                <div class="kop-lembaga">LEMBAGA LAYANAN DISABILITAS (LLD)</div>
                <div class="kop-alamat">Jl. Surya Kencana No. 1, Pamulang Barat, Kota Tangerang Selatan, Banten • Email: lld@unpam.ac.id</div>
            </td>
            <td style="width: 72px; text-align: right; vertical-align: middle;">
                @if ($logoLld)
                    <img src="{{ $logoLld }}" alt="LLD" style="height: 58px; width: auto;">
                @endif
            </td>
        </tr>
    </table>
    <div class="kop-line"></div>

    <div class="doc-title">
        <h2>Laporan Pencairan Uang Beasiswa &amp; Dana Pelatihan</h2>
        <p>
            Dicetak pada: {{ $tanggalCetak }}
            @if (!empty($filters['kategori'])) • Kategori: {{ $filters['kategori'] }} @endif
            @if (!empty($filters['periode'])) • Periode: {{ $filters['periode'] }} @endif
        </p>
    </div>

    <table class="summary-table">
        <tr>
            <td>
                <span class="sum-label">Total Dana Terverifikasi</span>
                <span class="sum-val">Rp {{ number_format($summary['totalNominal'] ?? 0, 0, ',', '.') }}</span>
            </td>
            <td>
                <span class="sum-label">Total Dana Beasiswa</span>
                <span class="sum-val">Rp {{ number_format($summary['totalBeasiswa'] ?? 0, 0, ',', '.') }}</span>
            </td>
            <td>
                <span class="sum-label">Total Dana Pelatihan</span>
                <span class="sum-val">Rp {{ number_format($summary['totalPelatihan'] ?? 0, 0, ',', '.') }}</span>
            </td>
            <td>
                <span class="sum-label">Bantuan Lainnya ({{ $summary['jumlahTransaksi'] ?? 0 }} Trx)</span>
                <span class="sum-val">Rp {{ number_format($summary['totalLainnya'] ?? 0, 0, ',', '.') }}</span>
            </td>
        </tr>
    </table>

    <table class="data-table">
        <thead>
            <tr>
                <th style="width: 28px;" class="text-center">No</th>
                <th style="width: 76px;">Tanggal</th>
                <th style="width: 155px;">Mahasiswa (NIM)</th>
                <th style="width: 95px;">Kategori</th>
                <th>Program / Keterangan</th>
                <th style="width: 95px;">Periode TS</th>
                <th style="width: 105px;" class="text-right">Nominal (Rp)</th>
                <th style="width: 85px;" class="text-center">Status</th>
            </tr>
        </thead>
        <tbody>
            @forelse ($rows as $idx => $r)
                <tr>
                    <td class="text-center">{{ $idx + 1 }}</td>
                    <td>{{ $r->tanggal_terima ? $r->tanggal_terima->format('d/m/Y') : '-' }}</td>
                    <td>
                        <strong>{{ $r->mahasiswa?->nama ?? '-' }}</strong><br>
                        <span style="font-size: 8pt; color: #475569;">{{ $r->mahasiswa?->nim ?? '-' }} • {{ $r->mahasiswa?->jurusan ?? '-' }}</span>
                    </td>
                    <td>{{ $r->kategori_dana }}</td>
                    <td>
                        <strong>{{ $r->nama_program }}</strong>
                        @if ($r->catatan)
                            <br><span style="font-size: 8pt; color: #475569;">{{ $r->catatan }}</span>
                        @endif
                    </td>
                    <td>{{ $r->periode ?? '-' }}</td>
                    <td class="text-right"><strong>Rp {{ number_format((int) $r->nominal, 0, ',', '.') }}</strong></td>
                    <td class="text-center">
                        @if ($r->status_verifikasi === 'terverifikasi')
                            <span class="badge badge-ok">Terverifikasi</span>
                        @elseif ($r->status_verifikasi === 'ditolak')
                            <span class="badge badge-rej">Ditolak</span>
                        @else
                            <span class="badge badge-wait">Menunggu</span>
                        @endif
                    </td>
                </tr>
            @empty
                <tr>
                    <td colspan="8" class="text-center" style="padding: 16px; color: #64748b;">Belum ada data pencairan uang pada filter terpilih.</td>
                </tr>
            @endforelse
        </tbody>
    </table>

    <div class="ttd-wrap">
        <div class="ttd-box">
            Tangerang Selatan, {{ $tanggalCetak }}<br>
            Kepala Lembaga Layanan Disabilitas,<br><br><br><br>
            <strong><u>Dr. Nani Rusnaeni, S.E., M.M.</u></strong><br>
            <span style="font-size: 8pt; color: #475569;">NIDN. 0412087501</span>
        </div>
    </div>
</body>
</html>
