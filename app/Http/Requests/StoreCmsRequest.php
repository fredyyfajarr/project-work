<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreCmsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'menu_slug' => ['sometimes', 'required', 'string', 'max:100'],
            'judul' => ['required', 'string', 'max:150'],
            'deskripsi' => ['nullable', 'string'],
            'link_berita' => ['nullable', 'url', 'max:255'],
            'meta' => ['nullable', 'array'],
            'meta.tag' => ['nullable', 'string', 'max:60'],
            'meta.indikator' => ['nullable', 'string', 'max:500'],
            'meta.target' => ['nullable', 'string', 'max:255'],
            'meta.pic' => ['nullable', 'string', 'max:150'],
            'meta.email' => ['nullable', 'email', 'max:150'],
            'meta.telepon' => ['nullable', 'string', 'max:100'],
            'meta.jam_layanan' => ['nullable', 'string', 'max:150'],
            'meta.nama_pejabat' => ['nullable', 'string', 'max:150'],
            'meta.jabatan_pejabat' => ['nullable', 'string', 'max:200'],
            'meta.subjudul' => ['nullable', 'string', 'max:150'],
            'meta.cta_label' => ['nullable', 'string', 'max:80'],
            'meta.kontak_nama' => ['nullable', 'string', 'max:100'],
            'meta.kontak_detail' => ['nullable', 'string', 'max:200'],
            'meta.whatsapp_url' => ['nullable', 'url', 'max:255'],
            'meta.informasi_poin' => ['nullable', 'array'],
            'meta.informasi_poin.*' => ['nullable', 'string', 'max:500'],
            'meta.berkas_wajib' => ['nullable', 'array'],
            'meta.berkas_wajib.*' => ['nullable', 'string', 'max:150'],
            'meta.syarat' => ['nullable', 'array'],
            'meta.syarat.*' => ['nullable', 'string', 'max:500'],
            'meta.alur' => ['nullable', 'array'],
            'meta.alur.*' => ['nullable', 'string', 'max:500'],
            'meta.benefit' => ['nullable', 'array'],
            'meta.benefit.*' => ['nullable', 'string', 'max:255'],
            'urutan' => ['nullable', 'integer', 'min:1'],
            'gambar' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            'status' => ['required', 'string', 'in:aktif,nonaktif'],
        ];
    }

    public function messages(): array
    {
        return [
            'menu_slug.required' => 'Lokasi menu CMS wajib dipilih.',
            'judul.required' => 'Judul wajib diisi.',
            'judul.max' => 'Judul maksimal 150 karakter.',
            'link_berita.url' => 'Tautan harus berupa URL lengkap, contoh: https://example.com/...',
            'meta.email.email' => 'Format email kontak layanan tidak valid.',
            'meta.whatsapp_url.url' => 'URL WhatsApp harus berupa tautan lengkap (https://wa.me/...).',
            'urutan.integer' => 'Urutan harus berupa angka.',
            'urutan.min' => 'Urutan minimal 1.',
            'gambar.image' => 'File gambar harus berupa gambar.',
            'gambar.mimes' => 'Format gambar harus JPG, JPEG, PNG, atau WEBP.',
            'gambar.max' => 'Ukuran gambar maksimal 4 MB.',
            'status.required' => 'Status wajib dipilih.',
            'status.in' => 'Status harus aktif atau nonaktif.',
        ];
    }
}
