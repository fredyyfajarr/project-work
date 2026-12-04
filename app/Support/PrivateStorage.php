<?php

namespace App\Support;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Symfony\Component\HttpFoundation\RedirectResponse;
use Symfony\Component\HttpFoundation\StreamedResponse;

class PrivateStorage
{
    public static function store(UploadedFile $file, string $directory): string
    {
        return $file->store($directory, 'local');
    }

    public static function delete(?string $path): void
    {
        if (! $path || Str::startsWith($path, ['http://', 'https://']) || str_contains($path, '..')) {
            return;
        }

        if (Storage::disk('local')->exists($path)) {
            Storage::disk('local')->delete($path);
        }

        if (Storage::disk('public')->exists($path)) {
            Storage::disk('public')->delete($path);
        }
    }

    public static function exists(?string $path): bool
    {
        if (! $path || str_contains($path, '..')) {
            return false;
        }

        return Storage::disk('local')->exists($path) || Storage::disk('public')->exists($path);
    }

    public static function response(
        ?string $path,
        ?string $downloadName = null,
        bool $download = false
    ): StreamedResponse|BinaryFileResponse|RedirectResponse {
        abort_if(! $path || str_contains($path, '..'), 404, 'Berkas tidak ditemukan.');

        if (Str::startsWith($path, ['http://', 'https://'])) {
            return redirect()->away($path);
        }

        $disk = Storage::disk('local')->exists($path)
            ? 'local'
            : (Storage::disk('public')->exists($path) ? 'public' : null);

        abort_if(! $disk, 404, 'Berkas tidak ditemukan di penyimpanan.');

        $filename = $downloadName ?: basename($path);
        $headers = [
            'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'private, no-store, no-cache, must-revalidate, max-age=0',
            'Pragma' => 'no-cache',
        ];

        return $download
            ? Storage::disk($disk)->download($path, $filename, $headers)
            : Storage::disk($disk)->response($path, $filename, $headers);
    }
}
