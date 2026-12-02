<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreMahasiswaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $clean = [];
        foreach (['nik', 'noHp', 'noHpAyah', 'noHpIbu'] as $field) {
            if ($this->has($field) && trim((string) $this->input($field)) === '-') {
                $clean[$field] = null;
            }
        }
        if ($clean !== []) {
            $this->merge($clean);
        }
    }

    public function rules(): array
    {
        return [
            'nim' => ['required', 'string', 'regex:/^[0-9]+$/', 'min:10', 'max:12', 'unique:mahasiswa,nim'],
            'nama' => ['required', 'string', 'max:50', "regex:/^[a-zA-Z\s.,'`-]+$/"],
            'jurusan' => ['nullable', 'string', 'max:100'],
            'angkatan' => ['nullable', 'string', 'max:50'],
            'jalurMasuk' => ['nullable', 'string', 'max:255'],
            'jenisReguler' => ['nullable', 'string', 'max:50'],
            'disabilitas' => ['nullable', 'string', 'max:255'],
            'nik' => ['nullable', 'string', 'regex:/^[0-9]+$/', 'min:15', 'max:16'],
            'jenisKelamin' => ['nullable', 'string', 'in:L,P,Laki-laki,Perempuan'],
            'tempatLahir' => ['nullable', 'string', 'max:100'],
            'tanggalLahir' => ['nullable', 'date'],
            'agama' => ['nullable', 'string', 'max:50'],
            'noHp' => ['nullable', 'string', 'regex:/^[0-9]+$/', 'max:15'],
            'email' => ['nullable', 'email', 'max:100'],
            'alamat' => ['nullable', 'string', 'max:500'],
            'fileKtp' => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:5120'],
            'fileKk' => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:5120'],
            'fileSuratKerja' => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:5120'],
            'fotoProfil' => ['nullable', 'file', 'mimes:jpg,jpeg,png', 'max:2048'],
            'jenisHambatan' => ['nullable', 'string', 'max:255'],
            'levelHambatan' => ['nullable', 'string', 'max:255'],
            'kemampuanMobilitas' => ['nullable', 'string', 'max:255'],
            'kemampuanBahasa' => ['nullable', 'string', 'max:255'],
            'status' => ['nullable', 'string', 'in:aktif,cuti,nonaktif,lulus'],
            'namaAyah' => ['nullable', 'string', 'max:50', "regex:/^[a-zA-Z\s.,'`-]+$/"],
            'namaIbu' => ['nullable', 'string', 'max:50', "regex:/^[a-zA-Z\s.,'`-]+$/"],
            'pekerjaanAyah' => ['nullable', 'string', 'max:100', "regex:/^[a-zA-Z\s.,'`\/()-]+$/"],
            'pekerjaanIbu' => ['nullable', 'string', 'max:100', "regex:/^[a-zA-Z\s.,'`\/()-]+$/"],
            'noHpAyah' => ['nullable', 'string', 'regex:/^[0-9]+$/', 'max:15'],
            'noHpIbu' => ['nullable', 'string', 'regex:/^[0-9]+$/', 'max:15'],
        ];
    }

    public function messages(): array
    {
        return [
            'nim.required' => 'NIM wajib diisi.',
            'nim.regex' => 'NIM harus berupa angka.',
            'nim.min' => 'NIM minimal 10 digit angka.',
            'nim.max' => 'NIM maksimal 12 digit angka.',
            'nim.unique' => 'NIM sudah terdaftar.',
            'nama.required' => 'Nama lengkap wajib diisi.',
            'nama.max' => 'Nama maksimal 50 karakter.',
            'nama.regex' => 'Nama lengkap hanya boleh berisi huruf (tidak boleh angka atau simbol).',
            'namaAyah.regex' => 'Nama ayah hanya boleh berisi huruf dan tanda baca nama.',
            'namaAyah.max' => 'Nama ayah maksimal 50 karakter.',
            'namaIbu.regex' => 'Nama ibu hanya boleh berisi huruf dan tanda baca nama.',
            'namaIbu.max' => 'Nama ibu maksimal 50 karakter.',
            'pekerjaanAyah.regex' => 'Pekerjaan ayah hanya boleh berisi huruf (tidak boleh angka atau simbol acak).',
            'pekerjaanIbu.regex' => 'Pekerjaan ibu hanya boleh berisi huruf (tidak boleh angka atau simbol acak).',
            'nik.regex' => 'NIK KTP harus berupa angka.',
            'nik.min' => 'NIK KTP minimal 15-16 digit angka.',
            'nik.max' => 'NIK KTP maksimal 16 digit angka.',
            'noHp.regex' => 'Nomor HP harus berupa angka.',
            'noHp.max' => 'Nomor HP maksimal 15 digit angka.',
            'noHpAyah.regex' => 'Nomor HP ayah harus berupa angka.',
            'noHpAyah.max' => 'Nomor HP ayah maksimal 15 digit angka.',
            'noHpIbu.regex' => 'Nomor HP ibu harus berupa angka.',
            'noHpIbu.max' => 'Nomor HP ibu maksimal 15 digit angka.',
            'jenisKelamin.in' => 'Jenis kelamin harus Laki-laki atau Perempuan.',
            'tanggalLahir.date' => 'Tanggal lahir harus berupa tanggal yang valid.',
            'email.email' => 'Format email tidak valid.',
            'email.max' => 'Email maksimal 100 karakter.',
            'status.in' => 'Status harus aktif, cuti, nonaktif, atau lulus.',
        ];
    }
}
