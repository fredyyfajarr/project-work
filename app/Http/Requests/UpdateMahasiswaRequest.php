<?php

namespace App\Http\Requests;

class UpdateMahasiswaRequest extends StoreMahasiswaRequest
{
    public function rules(): array
    {
        $rules = parent::rules();
        $rules['nim'] = ['required', 'string', 'regex:/^[0-9]+$/', 'min:10', 'max:12', 'unique:mahasiswa,nim,'.$this->route('id').',idMahasiswa'];
        $rules['hapusSuratKerja'] = ['nullable', 'boolean'];
        $rules['hapusKtp'] = ['nullable', 'boolean'];
        $rules['hapusKk'] = ['nullable', 'boolean'];
        $rules['hapusFotoProfil'] = ['nullable', 'boolean'];

        return $rules;
    }
}
