<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateProfilRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'email' => ['nullable', 'email', 'max:100'],
            'noHp' => ['nullable', 'string', 'regex:/^[0-9]+$/', 'max:15'],
            'alamat' => ['nullable', 'string', 'max:500'],
        ];
    }

    public function messages(): array
    {
        return [
            'email.email' => 'Format email tidak valid.',
            'email.max' => 'Email maksimal 100 karakter.',
            'noHp.regex' => 'Nomor HP harus berupa angka.',
            'noHp.max' => 'Nomor HP maksimal 15 digit angka.',
        ];
    }
}
