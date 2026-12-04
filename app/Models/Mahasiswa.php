<?php

namespace App\Models;

use App\Models\Akademik;
use App\Models\Aspirasi;
use App\Models\Beasiswa;
use App\Models\JadwalMahasiswa;
use App\Models\Keluarga;
use App\Models\Luaran;
use App\Models\MilestoneAkademik;
use App\Models\Nilai;
use App\Models\PermohonanSurat;
use App\Models\TracerStudy;
use App\Models\Upload;
use App\Models\User;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

#[Fillable([
    'nim',
    'nama',
    'jurusan',
    'angkatan',
    'jalurMasuk',
    'nik',
    'jenisKelamin',
    'tempatLahir',
    'tanggalLahir',
    'agama',
    'noHp',
    'email',
    'alamat',
    'jenisHambatan',
    'levelHambatan',
    'kemampuanMobilitas',
    'kemampuanBahasa',
    'jenisReguler',
    'fileKtp',
    'fileKk',
    'fileSuratKerja',
    'fileIdCard',
    'fotoProfil',
    'fotoProfilPending',
    'fotoProfilStatus',
    'fotoProfilCatatan',
    'skorToefl',
    'tanggalToefl',
    'fileSertifikatToefl',
    'disabilitas',
    'status',
])]
class Mahasiswa extends Model
{
    use HasFactory;

    protected $table = 'mahasiswa';

    protected $primaryKey = 'idMahasiswa';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected function casts(): array
    {
        return [
            'tanggalLahir' => 'date:Y-m-d',
            'tanggalToefl' => 'date:Y-m-d',
            'angkatan' => 'string',
        ];
    }

    public function akademik(): HasMany
    {
        return $this->hasMany(Akademik::class, 'idMahasiswa', 'idMahasiswa');
    }

    public function akademikTerbaru(): HasOne
    {
        return $this->hasOne(Akademik::class, 'idMahasiswa', 'idMahasiswa')
            ->ofMany('semester', 'max');
    }

    public function keluarga(): HasOne
    {
        return $this->hasOne(Keluarga::class, 'idMahasiswa', 'idMahasiswa');
    }

    public function akun(): HasOne
    {
        return $this->hasOne(User::class, 'idMahasiswa', 'idMahasiswa');
    }

    public function luaran(): HasMany
    {
        return $this->hasMany(Luaran::class, 'idMahasiswa', 'idMahasiswa');
    }

    public function jadwal(): HasMany
    {
        return $this->hasMany(JadwalMahasiswa::class, 'idMahasiswa', 'idMahasiswa');
    }

    public function aspirasi(): HasMany
    {
        return $this->hasMany(Aspirasi::class, 'mahasiswa_id', 'idMahasiswa');
    }

    public function nilai(): HasMany
    {
        return $this->hasMany(Nilai::class, 'mahasiswa_id', 'idMahasiswa');
    }

    public function uploads(): HasMany
    {
        return $this->hasMany(Upload::class, 'mahasiswa_id', 'idMahasiswa');
    }

    public function beasiswa(): HasMany
    {
        return $this->hasMany(Beasiswa::class, 'idMahasiswa', 'idMahasiswa');
    }

    public function beasiswaTerbaru(): HasOne
    {
        return $this->hasOne(Beasiswa::class, 'idMahasiswa', 'idMahasiswa')->ofMany('idBeasiswa', 'max');
    }

    public function tracerStudy(): HasMany
    {
        return $this->hasMany(TracerStudy::class, 'idMahasiswa', 'idMahasiswa');
    }

    public function tracerTerbaru(): HasOne
    {
        return $this->hasOne(TracerStudy::class, 'idMahasiswa', 'idMahasiswa')->ofMany('idTracer', 'max');
    }

    public function milestone(): HasMany
    {
        return $this->hasMany(MilestoneAkademik::class, 'idMahasiswa', 'idMahasiswa');
    }

    public function permohonanSurat(): HasMany
    {
        return $this->hasMany(PermohonanSurat::class, 'idMahasiswa', 'idMahasiswa');
    }

    public function pencairanDana(): HasMany
    {
        return $this->hasMany(PencairanDana::class, 'idMahasiswa', 'idMahasiswa');
    }

    /**
     * Hitung semester maksimal yang sudah / sedang ditempuh mahasiswa berdasarkan angkatan UNPAM.
     * Contoh angkatan: "2023/2024 Ganjil", "2024/2025 Genap", atau "2023".
     * Jika angkatan kosong/tidak valid, fallback ke 14 agar tidak memutus data lama.
     */
    public function getMaxAllowedSemester(): int
    {
        $angkatan = trim((string) ($this->angkatan ?? ''));
        $recordedMax = (int) ($this->akademik()->max('semester') ?? 0);

        if ($angkatan === '' || ! preg_match('/(20\d{2})/', $angkatan, $matches)) {
            return max(1, min(14, max($recordedMax, 14)));
        }

        $startYear = (int) $matches[1];
        $startTerm = str_contains(strtolower($angkatan), 'genap') ? 2 : 1;

        $nowMonth = (int) now()->format('n');
        $nowYear = (int) now()->format('Y');

        if ($nowMonth >= 9) {
            $currentAcademicYear = $nowYear;
            $currentTerm = 1;
        } elseif ($nowMonth <= 2) {
            $currentAcademicYear = $nowYear - 1;
            $currentTerm = 1;
        } else {
            $currentAcademicYear = $nowYear - 1;
            $currentTerm = 2;
        }

        $calculated = (($currentAcademicYear - $startYear) * 2) + ($currentTerm - $startTerm) + 1;

        return max(1, min(14, max($calculated, $recordedMax)));
    }

    /** @param Builder<Mahasiswa> $query */
    public function scopeActive(Builder $query): Builder
    {
        return $query->where('status', 'aktif');
    }

    /** @param Builder<Mahasiswa> $query */
    public function scopeByDisabilitas(Builder $query, string $jenis): Builder
    {
        return $query->where('disabilitas', $jenis);
    }

    /** @param Builder<Mahasiswa> $query */
    public function scopeSearch(Builder $query, string $keyword): Builder
    {
        return $query->where(function (Builder $q) use ($keyword): void {
            $q->where('nama', 'like', "%{$keyword}%")
                ->orWhere('nim', 'like', "%{$keyword}%")
                ->orWhere('jurusan', 'like', "%{$keyword}%");
        });
    }
}
