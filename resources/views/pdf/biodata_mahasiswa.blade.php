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
    <title>Biodata Mahasiswa - {{ $m->nim ?? $m->idMahasiswa }}</title>
    <style>
        @page {
            size: A4 portrait;
            margin: 12mm 15mm 12mm 15mm;
        }
        body {
            font-family: Arial, Helvetica, sans-serif;
            font-size: 10pt;
            color: #1e293b;
            line-height: 1.35;
            margin: 0;
        }
        .kop-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 0;
        }
        .kop-yayasan {
            font-size: 9.5pt;
            font-weight: bold;
            color: #1e3a8a;
            letter-spacing: 0.6px;
            text-transform: uppercase;
        }
        .kop-universitas {
            font-size: 13.5pt;
            font-weight: bold;
            color: #1e3a8a;
            margin: 1px 0;
            text-transform: uppercase;
        }
        .kop-lembaga {
            font-size: 11pt;
            font-weight: bold;
            color: #0f172a;
            margin-bottom: 2px;
            text-transform: uppercase;
        }
        .kop-alamat {
            font-size: 7.5pt;
            color: #475569;
            line-height: 1.25;
        }
        .kop-line {
            border-top: 2.5px solid #1e3a8a;
            border-bottom: 0.8px solid #1e3a8a;
            height: 2px;
            margin-top: 6px;
            margin-bottom: 12px;
        }
        .doc-title {
            text-align: center;
            margin: 10px 0 14px 0;
        }
        .doc-title h3 {
            font-size: 11.5pt;
            font-weight: bold;
            text-decoration: underline;
            margin: 0;
            text-transform: uppercase;
            color: #0f172a;
            letter-spacing: 0.4px;
        }
        .doc-title span {
            font-size: 8.5pt;
            color: #64748b;
        }
        .section-title {
            font-size: 9.5pt;
            font-weight: bold;
            background-color: #f1f5f9;
            color: #1e3a8a;
            padding: 4px 8px;
            border-left: 3.5px solid #2563eb;
            margin-top: 10px;
            margin-bottom: 6px;
            text-transform: uppercase;
        }
        table.data-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 9pt;
            margin-bottom: 8px;
        }
        table.data-table td {
            padding: 3px 5px;
            vertical-align: top;
        }
        table.data-table td.label {
            width: 30%;
            color: #475569;
            font-weight: 500;
        }
        table.data-table td.colon {
            width: 3%;
            text-align: center;
            color: #64748b;
        }
        table.data-table td.val {
            width: 67%;
            color: #0f172a;
            font-weight: 600;
        }
        table.grid-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 8.5pt;
            margin-top: 5px;
            margin-bottom: 10px;
        }
        table.grid-table th {
            background-color: #f1f5f9;
            color: #0f172a;
            border: 1px solid #cbd5e1;
            padding: 5px;
            text-align: center;
            font-weight: bold;
            text-transform: uppercase;
            font-size: 8pt;
        }
        table.grid-table td {
            border: 1px solid #cbd5e1;
            padding: 4px 5px;
            text-align: left;
        }
        table.grid-table tr:nth-child(even) {
            background-color: #f8fafc;
        }
        .text-center { text-align: center !important; }
        .text-right { text-align: right !important; }
        .font-bold { font-weight: bold !important; }
        .badge {
            display: inline-block;
            padding: 1.5px 6px;
            border-radius: 3px;
            font-size: 8pt;
            font-weight: bold;
        }
        .badge-blue { background-color: #dbeafe; color: #1e40af; }
        .badge-green { background-color: #dcfce7; color: #166534; }
        .badge-amber { background-color: #fef3c7; color: #92400e; }
        .signature-section {
            margin-top: 20px;
            width: 100%;
            page-break-inside: avoid;
        }
        .signature-table {
            width: 100%;
            font-size: 9pt;
        }
        .signature-box {
            text-align: center;
            width: 45%;
            vertical-align: top;
        }
        .avoid-break {
            page-break-inside: avoid;
        }
    </style>
</head>
<body>

    <!-- KOP RESMI LEMBAGA -->
    <table class="kop-table">
        <tr>
            <td style="width: 75px; text-align: left; vertical-align: middle;">
                @if($logoUnpam)
                    <img src="{{ $logoUnpam }}" style="height: 65px; width: auto;" alt="Logo UNPAM">
                @endif
            </td>
            <td style="text-align: center; vertical-align: middle; padding: 0 10px;">
                <div class="kop-yayasan">YAYASAN SASMITA JAYA</div>
                <div class="kop-universitas">UNIVERSITAS PAMULANG</div>
                <div class="kop-lembaga">LEMBAGA LAYANAN DISABILITAS (LLD)</div>
                <div class="kop-alamat">
                    Kampus Viktor Lt. 1, Jl. Raya Puspitek No. 46 Buaran, Serpong, Tangerang Selatan, Banten 15310<br>
                    Telp: (021) 7412566 | Email: lld@unpam.ac.id | Website: lld.unpam.ac.id
                </div>
            </td>
            <td style="width: 75px; text-align: right; vertical-align: middle;">
                @if($logoLld)
                    <img src="{{ $logoLld }}" style="height: 65px; width: auto;" alt="Logo LLD">
                @endif
            </td>
        </tr>
    </table>
    <div class="kop-line"></div>

    <div class="doc-title">
        <h3>LEMBAR BIODATA MAHASISWA DISABILITAS</h3>
        <span>Nomor Induk / Arsip Data Akademik & Kemahasiswaan Inklusif</span>
    </div>

    <!-- 1. DATA PRIBADI & AKADEMIK -->
    <div class="section-title">I. IDENTITAS PRIBADI & AKADEMIK</div>
    <table class="data-table">
        <tr>
            <td class="label">Nama Lengkap</td>
            <td class="colon">:</td>
            <td class="val">{{ $m->nama ?? '-' }}</td>
        </tr>
        <tr>
            <td class="label">Nomor Induk Mahasiswa (NIM)</td>
            <td class="colon">:</td>
            <td class="val">{{ $m->nim ?? '-' }}</td>
        </tr>
        <tr>
            <td class="label">Program Studi / Jurusan</td>
            <td class="colon">:</td>
            <td class="val">{{ $m->jurusan ?? '-' }}</td>
        </tr>
        <tr>
            <td class="label">Tahun Masuk / Angkatan</td>
            <td class="colon">:</td>
            <td class="val">{{ $m->angkatan ?? '-' }}</td>
        </tr>
        <tr>
            <td class="label">Jenis Perkuliahan (Kelas)</td>
            <td class="colon">:</td>
            <td class="val">{{ $m->jenisReguler ?? '-' }}</td>
        </tr>
        <tr>
            <td class="label">Jalur Masuk / Beasiswa</td>
            <td class="colon">:</td>
            <td class="val">{{ $m->jalurMasuk ?? 'Reguler' }}</td>
        </tr>
        <tr>
            <td class="label">Kategori Disabilitas</td>
            <td class="colon">:</td>
            <td class="val"><span class="badge badge-blue">{{ $m->disabilitas ?? '-' }}</span></td>
        </tr>
        <tr>
            <td class="label">Level Hambatan</td>
            <td class="colon">:</td>
            <td class="val">{{ $m->levelHambatan ?? '-' }}</td>
        </tr>
        <tr>
            <td class="label">Kemampuan Mobilitas</td>
            <td class="colon">:</td>
            <td class="val">{{ $m->kemampuanMobilitas ?? '-' }}</td>
        </tr>
        <tr>
            <td class="label">Kemampuan Bahasa / Komunikasi</td>
            <td class="colon">:</td>
            <td class="val">{{ $m->kemampuanBahasa ?? '-' }}</td>
        </tr>
        <tr>
            <td class="label">Status Mahasiswa</td>
            <td class="colon">:</td>
            <td class="val"><span class="badge badge-green">{{ strtoupper($m->status ?? 'AKTIF') }}</span></td>
        </tr>
        <tr>
            <td class="label">Tempat, Tanggal Lahir</td>
            <td class="colon">:</td>
            <td class="val">{{ $m->tempatLahir ?? '-' }}, {{ $m->tanggalLahir ? date('d F Y', strtotime($m->tanggalLahir)) : '-' }}</td>
        </tr>
        <tr>
            <td class="label">Jenis Kelamin / Agama</td>
            <td class="colon">:</td>
            <td class="val">{{ $m->jenisKelamin ?? '-' }} / {{ $m->agama ?? '-' }}</td>
        </tr>
        <tr>
            <td class="label">Nomor Handphone / WhatsApp</td>
            <td class="colon">:</td>
            <td class="val">{{ $m->noHp ?? '-' }}</td>
        </tr>
        <tr>
            <td class="label">Alamat Email</td>
            <td class="colon">:</td>
            <td class="val">{{ $m->email ?? '-' }}</td>
        </tr>
        <tr>
            <td class="label">Alamat Tempat Tinggal</td>
            <td class="colon">:</td>
            <td class="val">{{ $m->alamat ?? '-' }}</td>
        </tr>
    </table>

    <!-- 2. DATA KELUARGA / ORANG TUA -->
    <div class="avoid-break">
        <div class="section-title">II. DATA KELUARGA & KONTAK DARURAT</div>
        <table class="data-table">
            <tr>
                <td class="label">Nama Ayah</td>
                <td class="colon">:</td>
                <td class="val">{{ $m->keluarga?->namaAyah ?? '-' }}</td>
            </tr>
            <tr>
                <td class="label">Pekerjaan Ayah</td>
                <td class="colon">:</td>
                <td class="val">{{ $m->keluarga?->pekerjaanAyah ?? '-' }}</td>
            </tr>
            <tr>
                <td class="label">No. Telepon / HP Ayah</td>
                <td class="colon">:</td>
                <td class="val">{{ $m->keluarga?->noHpAyah ?? '-' }}</td>
            </tr>
            <tr>
                <td class="label">Nama Ibu</td>
                <td class="colon">:</td>
                <td class="val">{{ $m->keluarga?->namaIbu ?? '-' }}</td>
            </tr>
            <tr>
                <td class="label">Pekerjaan Ibu</td>
                <td class="colon">:</td>
                <td class="val">{{ $m->keluarga?->pekerjaanIbu ?? '-' }}</td>
            </tr>
            <tr>
                <td class="label">No. Telepon / HP Ibu</td>
                <td class="colon">:</td>
                <td class="val">{{ $m->keluarga?->noHpIbu ?? '-' }}</td>
            </tr>
        </table>
    </div>

    <!-- 3. RIWAYAT PERKEMBANGAN AKADEMIK -->
    <div class="avoid-break">
        <div class="section-title">III. RIWAYAT PERKEMBANGAN AKADEMIK</div>
        <table class="grid-table">
            <thead>
                <tr>
                    <th style="width: 18%;">Semester</th>
                    <th style="width: 18%;">IPS</th>
                    <th style="width: 20%;">IPK Kumulatif</th>
                    <th style="width: 18%;">SKS Semester</th>
                    <th style="width: 26%;">Status Akademik</th>
                </tr>
            </thead>
            <tbody>
                @forelse($m->akademik as $akd)
                    <tr>
                        <td class="text-center font-bold">Semester {{ $akd->semester }}</td>
                        <td class="text-center">{{ number_format((float)$akd->ips, 2) }}</td>
                        <td class="text-center font-bold">{{ number_format((float)$akd->ipk, 2) }}</td>
                        <td class="text-center">{{ $akd->sks ?? '-' }}</td>
                        <td class="text-center">{{ $akd->status ?? 'Aktif' }}</td>
                    </tr>
                @empty
                    <tr>
                        <td colspan="5" class="text-center" style="color: #64748b; padding: 8px;">Belum ada riwayat akademik per semester yang dicatat.</td>
                    </tr>
                @endforelse
            </tbody>
        </table>
    </div>

    <!-- TANDA TANGAN & PENGESAHAN -->
    <div class="signature-section">
        <table class="signature-table">
            <tr>
                <td class="signature-box">
                    Mahasiswa Bersangkutan,
                    <br><br><br><br>
                    <strong><u>{{ $m->nama }}</u></strong><br>
                    NIM. {{ $m->nim ?? '-' }}
                </td>
                <td style="width: 10%;"></td>
                <td class="signature-box">
                    Tangerang Selatan, {{ $tanggalCetak }}<br>
                    Kepala Lembaga Layanan Disabilitas<br>
                    Universitas Pamulang,
                    <br><br><br><br>
                    <strong><u>Dr. Nani Rusnaeni, S.E., M.M.</u></strong><br>
                    NIDN. 0418097104
                </td>
            </tr>
        </table>
    </div>

</body>
</html>
