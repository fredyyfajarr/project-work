<?php

namespace App\Support;

use Illuminate\Support\Str;

/**
 * Helper kanonikal untuk sanitasi dan normalisasi data Excel mahasiswa & alumni LLD UNPAM
 * (digunakan bersama oleh ImportService dan MasterDataImportService).
 */
class ImportNormalizer
{
    public static function cleanText(mixed $value): ?string
    {
        if ($value === null) {
            return null;
        }

        $str = str_replace(["\u{00A0}", "\r\n", "\r", "\n"], ' ', (string) $value);
        $str = trim((string) preg_replace('/\s+/', ' ', $str));

        if ($str === '' || $str === '-') {
            return null;
        }

        return $str;
    }

    public static function cleanNim(mixed $value): ?string
    {
        if ($value === null) {
            return null;
        }

        if (is_int($value)) {
            return (string) $value;
        }

        if (is_float($value)) {
            return number_format($value, 0, '', '');
        }

        $str = self::cleanText($value);
        if ($str === null) {
            return null;
        }

        // Hapus akhiran desimal Excel seperti ".00" atau ".0"
        $str = (string) preg_replace('/\.0+$/', '', $str);
        $digits = (string) preg_replace('/\D+/', '', $str);

        return $digits !== '' ? $digits : null;
    }

    public static function cleanNik(mixed $value): ?string
    {
        return self::cleanNim($value);
    }

    public static function cleanPhone(mixed $value): ?string
    {
        $str = self::cleanText($value);
        if ($str === null) {
            return null;
        }

        // Jika berisi lebih dari satu nomor (mis. "0815... & +62813..."), ambil nomor utama pertama
        $parts = preg_split('/\s*(?:&|\/|,|;|\bdan\b)\s*/i', $str);
        $primary = trim((string) ($parts[0] ?? $str));

        $digits = (string) preg_replace('/\D+/', '', $primary);
        if ($digits === '') {
            return null;
        }

        // Normalisasi awalan +62 / 628 -> 08 dan 8xxx (angka Excel kehilangan nol depan) -> 08xxx
        if (str_starts_with($digits, '628')) {
            $digits = '0'.substr($digits, 2);
        } elseif (str_starts_with($digits, '8') && strlen($digits) >= 9 && strlen($digits) <= 13) {
            $digits = '0'.$digits;
        }

        return substr($digits, 0, 15);
    }

    public static function cleanEmail(mixed $value): ?string
    {
        $str = self::cleanText($value);
        if ($str === null) {
            return null;
        }

        $str = strtolower(str_replace(' ', '', $str));

        return filter_var($str, FILTER_VALIDATE_EMAIL) ? $str : null;
    }

    /**
     * Format nama orang menjadi Title Case (huruf kapital di setiap awal kata / nama depan),
     * membersihkan catatan status yang terselip seperti "(tidak beasiswa)",
     * serta mempertahankan gelar akademik & singkatan umum dengan rapi.
     */
    public static function formatPersonName(mixed $value): ?string
    {
        $str = self::cleanText($value);
        if ($str === null) {
            return null;
        }

        // Hapus catatan status yang terselip di kolom nama (mis. "Moh. Ardiansyah (tidak beasiswa)")
        $str = trim((string) preg_replace('/\s*\((?:tidak|non)\s*beasiswa\)\s*/i', ' ', $str));
        // Rapikan titik tanpa spasi di singkatan depan nama seperti "M.Adam" -> "M. Adam", "A.Muh." -> "A. Muh."
        // tanpa memecah gelar akademik seperti "S.E.", "M.Pd", "S.Kom", "S.H.".
        $str = (string) preg_replace(
            '/\b([A-Za-z]{1,3})\.(?=(?!Pd\b|Kom\b|Si\b|Ag\b|Sos\b|Hum\b|Psi\b|Kes\b|Tr\b|E\.|H\.)[A-Za-z]{2,})/i',
            '$1. ',
            $str
        );
        $str = trim((string) preg_replace('/\s+/', ' ', $str));

        if ($str === '') {
            return null;
        }

        $preserveUpper = ['S.E.', 'S.H.', 'S.PD.', 'S.KOM.', 'S.SOS.', 'S.AG.', 'M.M.', 'M.H.', 'M.SI.', 'DR.', 'H.', 'HJ.', 'FX'];
        $specialCasing = [
            'm.pd' => 'M.Pd',
            'm.pd.' => 'M.Pd.',
            's.pd' => 'S.Pd',
            's.pd.' => 'S.Pd.',
            's.kom' => 'S.Kom',
            's.kom.' => 'S.Kom.',
            's.e.' => 'S.E.',
            's.e' => 'S.E.',
            'm.kom' => 'M.Kom',
            'm.kom.' => 'M.Kom.',
            'm.si' => 'M.Si',
            '(alm.)' => '(Alm.)',
            '(alm)' => '(Alm.)',
            '(almarhum)' => '(Almarhum)',
            'alm.' => 'Alm.',
            'br.' => 'Br.',
            'bin' => 'Bin',
            'binti' => 'Binti',
        ];

        $tokens = explode(' ', $str);
        $formatted = [];

        foreach ($tokens as $token) {
            $lower = mb_strtolower($token, 'UTF-8');
            if (isset($specialCasing[$lower])) {
                $formatted[] = $specialCasing[$lower];
                continue;
            }

            $upper = mb_strtoupper($token, 'UTF-8');
            if (in_array($upper, $preserveUpper, true)) {
                $formatted[] = $upper;
                continue;
            }

            // Pertahankan tanda kurung pembuka/penutup dan tanda hubung (mis. "Abdul-Aziz", "(Alm.)")
            $formatted[] = (string) preg_replace_callback(
                '/([(\'"]*)([^\s\-\/\'"]+)([)\'"]*)/u',
                function (array $m) {
                    $word = mb_strtolower($m[2], 'UTF-8');
                    $first = mb_strtoupper(mb_substr($word, 0, 1, 'UTF-8'), 'UTF-8');
                    $rest = mb_substr($word, 1, null, 'UTF-8');

                    return $m[1].$first.$rest.$m[3];
                },
                $token
            );
        }

        return implode(' ', $formatted);
    }

    /** Kunci pembanding nama untuk deteksi duplikat / NIM tertukar. */
    public static function nameFingerprint(?string $name): string
    {
        $clean = self::formatPersonName($name);
        if ($clean === null) {
            return '';
        }

        return (string) preg_replace('/[^a-z0-9]/', '', mb_strtolower($clean, 'UTF-8'));
    }

    public static function normalizeGender(mixed $value): string
    {
        $val = mb_strtolower((string) self::cleanText($value), 'UTF-8');
        if ($val === 'p' || str_contains($val, 'perempuan') || str_contains($val, 'wanita')) {
            return 'Perempuan';
        }

        return 'Laki-laki';
    }

    public static function normalizeAgama(mixed $value): ?string
    {
        $raw = self::cleanText($value);
        if ($raw === null) {
            return null;
        }

        $lower = mb_strtolower($raw, 'UTF-8');

        return match (true) {
            str_contains($lower, 'islam') => 'Islam',
            str_contains($lower, 'protestan') || $lower === 'kristen' => 'Kristen Protestan',
            str_contains($lower, 'katolik') => 'Katolik',
            str_contains($lower, 'hindu') => 'Hindu',
            str_contains($lower, 'budd') || str_contains($lower, 'budh') => 'Buddha',
            str_contains($lower, 'khong') || str_contains($lower, 'kong') => 'Khonghucu',
            default => self::formatPersonName($raw),
        };
    }

    public static function normalizeJalurMasuk(mixed $value): ?string
    {
        $raw = self::cleanText($value);
        if ($raw === null) {
            return null;
        }

        $lower = mb_strtolower($raw, 'UTF-8');

        if (str_contains($lower, 'non beasiswa') || str_contains($lower, 'tidak beasiswa')) {
            return 'Non Beasiswa';
        }
        if (str_contains($lower, 'adik') && str_contains($lower, 'yayasan')) {
            return 'Beasiswa Yayasan & ADiK';
        }
        if (str_contains($lower, 'sasmita') || $lower === 'beasiswa yayasan') {
            return 'Beasiswa Sasmita Jaya Group';
        }
        if (str_contains($lower, 'adik')) {
            return 'Beasiswa ADiK Kemendiktisaintek';
        }

        return $raw;
    }

    /**
     * Normalisasi Program Studi:
     * - Mengabaikan nilai status yang tidak sengaja masuk kolom Prodi (mis. "Wisuda ke 117", "Proses Revisi").
     * - Memperbaiki typo umum ("Akutansi" -> "Akuntansi", "Tehnik" -> "Teknik").
     * - Menstandarkan posisi jenjang di depan (mis. "Ilmu Komunikasi S1" -> "S1 Ilmu Komunikasi").
     */
    public static function normalizeProgramStudi(mixed $raw, ?string $jenjang = null): ?string
    {
        $val = self::cleanText($raw);
        if ($val === null) {
            return null;
        }

        $lower = mb_strtolower($val, 'UTF-8');
        if (
            str_contains($lower, 'wisuda')
            || str_contains($lower, 'revisi')
            || str_contains($lower, 'mengundurkan')
            || str_contains($lower, 'lulus')
        ) {
            return null;
        }

        $val = str_ireplace(['Akutansi', 'Tehnik'], ['Akuntansi', 'Teknik'], $val);
        $val = (string) preg_replace('/\s*[–—-]\s*(S1|S2|D3|D4)\b/i', ' $1', $val);

        // Deteksi jenjang di akhir string: "Teknik Informatika S1" atau "Teknik Informatika (S2)"
        $detectedDegree = null;
        if (preg_match('/^(S1|S2|D3|D4)\b/i', $val, $m)) {
            $detectedDegree = strtoupper($m[1]);
            $val = trim(substr($val, strlen($m[0])));
        } elseif (preg_match('/\s*\(?(S1|S2|D3|D4)\)?$/i', $val, $m)) {
            $detectedDegree = strtoupper($m[1]);
            $val = trim(substr($val, 0, -strlen($m[0])));
        } elseif ($jenjang && preg_match('/(S1|S2|D3|D4)/i', $jenjang, $m)) {
            $detectedDegree = strtoupper($m[1]);
        }

        // Ubah "Magister Hukum" + S2 -> "S2 Hukum" agar konsisten, atau pertahankan jika sudah rapi
        if ($detectedDegree && $val !== '') {
            return $detectedDegree.' '.$val;
        }

        return $val;
    }

    /**
     * Format angkatan ke Tahun Semester (TS): "YYYY/(YYYY+1) Ganjil|Genap".
     */
    public static function normalizeAngkatanTs(mixed $tahunMasuk, mixed $termRaw = null, ?string $nim = null): ?string
    {
        $rawYear = self::cleanText($tahunMasuk);
        $rawTerm = self::cleanText($termRaw);

        // Jika sudah berbentuk TS lengkap seperti "2024/2025 Genap"
        if ($rawYear !== null && preg_match('/^(20\d{2})\s*\/\s*(20\d{2})\s+(ganjil|genap)$/i', $rawYear, $m)) {
            return $m[1].'/'.$m[2].' '.ucfirst(strtolower($m[3]));
        }

        $year = null;
        if ($rawYear !== null && preg_match('/(20\d{2})/', $rawYear, $m)) {
            $year = (int) $m[1];
        } elseif ($nim !== null && preg_match('/^(\d{2})/', $nim, $m)) {
            $prefix = (int) $m[1];
            $year = $prefix > 50 ? 1900 + $prefix : 2000 + $prefix;
        }

        if ($year === null) {
            return $rawYear;
        }

        $termSource = mb_strtolower(($rawTerm ?? '').' '.($rawYear ?? ''), 'UTF-8');
        $term = str_contains($termSource, 'genap') ? 'Genap' : 'Ganjil';

        return $year.'/'.($year + 1).' '.$term;
    }

    /**
     * Klasifikasi status akademik & tahapan milestone berdasarkan kebijakan LLD:
     * "Lulus" berarti sudah wisuda / menerima ijazah.
     * "Proses Revisi", "Sidang", dan "Menunggu Wisuda" tetap berstatus "aktif"
     * dengan progres Sempro/TA/Wisuda yang akurat untuk Pemantauan Akademik.
     *
     * @return array{
     *     status: 'aktif'|'lulus'|'nonaktif',
     *     sempro: ?string,
     *     sidang_skripsi: ?string,
     *     wisuda: ?string,
     *     catatan: ?string
     * }
     */
    public static function classifyAcademicStage(
        mixed $semesterRaw = null,
        mixed $keteranganStatusRaw = null,
        mixed $statusRaw = null,
        bool $isFromAlumniSheet = false
    ): array {
        $semesterText = self::cleanText($semesterRaw) ?? '';
        $ketText = self::cleanText($keteranganStatusRaw) ?? '';
        $statusText = self::cleanText($statusRaw) ?? '';

        $combined = mb_strtolower(trim($semesterText.' '.$ketText.' '.$statusText), 'UTF-8');
        $note = $ketText !== '' ? $ketText : ($semesterText !== '' && ! ctype_digit($semesterText) ? $semesterText : null);

        // 1. Mengundurkan diri / DO
        if (str_contains($combined, 'mengundurkan diri') || str_contains($combined, 'drop out')) {
            return [
                'status' => 'nonaktif',
                'sempro' => null,
                'sidang_skripsi' => null,
                'wisuda' => null,
                'catatan' => $note ?: 'Mengundurkan Diri',
            ];
        }

        // 2. Proses Revisi Skripsi / Baru Sidang (belum wisuda/ijazah -> tetap aktif)
        if (str_contains($combined, 'revisi') || (str_contains($combined, 'sidang') && ! str_contains($combined, 'wisuda'))) {
            return [
                'status' => 'aktif',
                'sempro' => 'selesai',
                'sidang_skripsi' => 'diproses',
                'wisuda' => null,
                'catatan' => $note,
            ];
        }

        // 3. Menunggu Wisuda (sudah lulus sidang, tetapi belum wisuda/terima ijazah -> tetap aktif)
        if (str_contains($combined, 'nunggu wisuda') || str_contains($combined, 'menunggu wisuda')) {
            return [
                'status' => 'aktif',
                'sempro' => 'selesai',
                'sidang_skripsi' => 'selesai',
                'wisuda' => 'terdaftar',
                'catatan' => $note,
            ];
        }

        // 4. Sudah Wisuda / Lulus resmi (terima ijazah)
        if (
            str_contains($combined, 'sudah wisuda')
            || str_contains($combined, 'wisuda ke')
            || str_contains($combined, 'sudah bayar wisuda')
            || str_contains($combined, 'lulus')
        ) {
            return [
                'status' => 'lulus',
                'sempro' => 'selesai',
                'sidang_skripsi' => 'selesai',
                'wisuda' => 'selesai',
                'catatan' => $note,
            ];
        }

        // 5. Fallback untuk baris di sheet Alumni yang hanya bertuliskan "Non Aktif" tanpa catatan revisi/menunggu
        if ($isFromAlumniSheet && str_contains(mb_strtolower($statusText, 'UTF-8'), 'non aktif')) {
            return [
                'status' => 'lulus',
                'sempro' => 'selesai',
                'sidang_skripsi' => 'selesai',
                'wisuda' => 'selesai',
                'catatan' => $note,
            ];
        }

        return [
            'status' => 'aktif',
            'sempro' => null,
            'sidang_skripsi' => null,
            'wisuda' => null,
            'catatan' => null,
        ];
    }

    /**
     * Normalisasi nama header kolom Excel menjadi kunci snake_case yang toleran terhadap spasi & typo.
     */
    public static function normalizeHeaderKey(mixed $header): string
    {
        $clean = mb_strtolower((string) self::cleanText($header), 'UTF-8');
        $clean = str_replace(['/', '-', '.', '(', ')', ','], ' ', $clean);
        $clean = trim((string) preg_replace('/\s+/', '_', $clean));

        // Alias typo yang muncul di template Excel LLD
        return match ($clean) {
            'gnjil_genap', 'ganjil_genap' => 'ganjil_genap',
            'no_telphone', 'no_telephone', 'no_telp', 'no_hp' => 'no_hp',
            'ket', 'keterangan', 'keterangan_tambahan' => 'keterangan_tambahan',
            'reg', 'reguler' => 'reguler',
            default => $clean,
        };
    }

    public static function normalizeReguler(mixed $value): ?string
    {
        $val = self::cleanText($value);
        if ($val === null) {
            return null;
        }

        if (Str::startsWith(mb_strtolower($val, 'UTF-8'), 'reguler')) {
            return $val;
        }

        return 'Reguler '.strtoupper($val);
    }
}
