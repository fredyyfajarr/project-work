<?php

namespace App\Http\Controllers;

use App\Models\Akademik;
use App\Models\Aspirasi;
use App\Models\Beasiswa;
use App\Models\JadwalMahasiswa;
use App\Models\Luaran;
use App\Models\Mahasiswa;
use App\Models\MilestoneAkademik;
use App\Models\PencairanDana;
use App\Models\PermohonanSurat;
use App\Support\PrivateStorage;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class FileController extends Controller
{
    private function authorizeOwnerOrOfficer(int $ownerMahasiswaId, array $allowedOfficerRoles = ['admin', 'ketua', 'staff', 'staff_serang']): void
    {
        $user = Auth::user();
        abort_if(! $user, 403, 'Silakan login terlebih dahulu.');

        if (in_array($user->role ?? '', $allowedOfficerRoles, true)) {
            return;
        }

        if (in_array($user->role ?? '', ['mahasiswa', 'alumni'], true) && (int) $user->idMahasiswa === $ownerMahasiswaId) {
            return;
        }

        abort(403, 'Anda tidak berhak mengakses berkas pribadi mahasiswa ini.');
    }

    public function jadwal(int $id)
    {
        $jadwal = JadwalMahasiswa::findOrFail($id);
        $this->authorizeOwnerOrOfficer((int) $jadwal->idMahasiswa);

        return PrivateStorage::response($jadwal->file_jadwal, $jadwal->nama_file ?: basename((string) $jadwal->file_jadwal), true);
    }

    public function previewJadwal(int $id)
    {
        $jadwal = JadwalMahasiswa::findOrFail($id);
        $this->authorizeOwnerOrOfficer((int) $jadwal->idMahasiswa);

        return PrivateStorage::response($jadwal->file_jadwal, $jadwal->nama_file ?: basename((string) $jadwal->file_jadwal), false);
    }

    public function privat(Request $request, string $type, int $id, ?string $field = null)
    {
        $download = $request->boolean('download');
        $path = null;

        switch ($type) {
            case 'dokumen':
                $allowedFields = ['fileKtp', 'fileKk', 'fileSuratKerja', 'fileIdCard', 'fileSertifikatToefl'];
                abort_unless(in_array($field, $allowedFields, true), 404);
                $mhs = Mahasiswa::findOrFail($id);
                $this->authorizeOwnerOrOfficer((int) $mhs->idMahasiswa);
                $path = $mhs->$field;
                break;

            case 'profil':
                $profilField = $field ?: 'aktif';
                abort_unless(in_array($profilField, ['aktif', 'pending'], true), 404);
                $mhs = Mahasiswa::findOrFail($id);
                $this->authorizeOwnerOrOfficer(
                    (int) $mhs->idMahasiswa,
                    $profilField === 'pending' ? ['admin'] : ['admin', 'ketua', 'staff', 'staff_serang']
                );
                $path = $profilField === 'pending' ? $mhs->fotoProfilPending : $mhs->fotoProfil;
                break;

            case 'khs':
                $ak = Akademik::findOrFail($id);
                $this->authorizeOwnerOrOfficer((int) $ak->idMahasiswa);
                $path = $ak->fileKhs;
                break;

            case 'surat':
                $surat = PermohonanSurat::findOrFail($id);
                $this->authorizeOwnerOrOfficer((int) $surat->idMahasiswa, ['admin']);
                if ($field === 'jadi') {
                    $path = $surat->file_surat_jadi;
                } elseif ($field === 'selesai') {
                    $path = $surat->file_surat_selesai;
                } elseif ($field === 'bukti-dana') {
                    $path = $surat->bukti_penyerahan_uang;
                } elseif ($field && preg_match('/^lampiran-(\d+)$/', $field, $matches) === 1) {
                    $idx = (int) $matches[1];
                    $list = $surat->lampiran_list;
                    $path = $list[$idx] ?? null;
                } else {
                    abort(404);
                }
                break;

            case 'pencairan':
                $pencairan = PencairanDana::findOrFail($id);
                $this->authorizeOwnerOrOfficer((int) $pencairan->idMahasiswa, ['admin', 'ketua', 'staff']);
                $path = $pencairan->foto_bukti;
                break;

            case 'beasiswa':
                $beasiswaField = $field ?: 'buku_tabungan';
                abort_unless(in_array($beasiswaField, ['sk_rektor', 'buku_tabungan'], true), 404);
                $beasiswa = Beasiswa::findOrFail($id);
                $this->authorizeOwnerOrOfficer((int) $beasiswa->idMahasiswa, ['admin', 'staff']);
                $path = $beasiswaField === 'sk_rektor' ? $beasiswa->fileSkRektor : $beasiswa->fileBukuTabungan;
                break;

            case 'milestone':
                $ms = MilestoneAkademik::findOrFail($id);
                $this->authorizeOwnerOrOfficer((int) $ms->idMahasiswa);
                $path = $ms->berkas_bukti;
                break;

            case 'luaran':
                $luaran = Luaran::findOrFail($id);
                $this->authorizeOwnerOrOfficer((int) $luaran->idMahasiswa, ['admin', 'ketua', 'staff', 'staff_serang']);
                $path = $luaran->fileBukti;
                break;

            case 'aspirasi':
                $aspirasi = Aspirasi::findOrFail($id);
                $this->authorizeOwnerOrOfficer((int) $aspirasi->mahasiswa_id);
                $path = $aspirasi->file_lampiran;
                break;

            default:
                abort(404);
        }

        return PrivateStorage::response($path, null, $download);
    }
}
