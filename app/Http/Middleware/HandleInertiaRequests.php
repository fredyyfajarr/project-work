<?php

namespace App\Http\Middleware;

use App\Services\CmsContentService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'auth' => [
                'user' => function () use ($request) {
                    $user = $request->user();
                    if (! $user) {
                        return null;
                    }
                    $userData = $user->only('idUser', 'username', 'email', 'role', 'status', 'idMahasiswa');
                    $mhs = $user->idMahasiswa ? $user->mahasiswa : null;
                    $userData['mahasiswa'] = $mhs ? $mhs->only('idMahasiswa', 'nim', 'nama', 'prodi', 'angkatan', 'jenis_disabilitas', 'status', 'fotoProfil') : null;
                    return $userData;
                },
            ],
            'pendingResetCount' => fn () => $request->user() && in_array($request->user()->role, ['admin', 'staff', 'staff_serang', 'ketua'])
                ? (app()->runningUnitTests()
                    ? \App\Models\PasswordResetRequest::where('status', 'pending')->count()
                    : Cache::remember('admin.pending_reset_count', 30, fn () => \App\Models\PasswordResetRequest::where('status', 'pending')->count()))
                : 0,
            'pendingFotoCount' => fn () => $request->user() && in_array($request->user()->role, ['admin', 'staff', 'staff_serang', 'ketua'])
                ? (app()->runningUnitTests()
                    ? \App\Models\Mahasiswa::where('fotoProfilStatus', 'pending')->count()
                    : Cache::remember('admin.pending_foto_count', 30, fn () => \App\Models\Mahasiswa::where('fotoProfilStatus', 'pending')->count()))
                : 0,
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
                'token' => function () use ($request) {
                    if (! $request->session()->has('success') && ! $request->session()->has('error')) {
                        return null;
                    }
                    if (! $request->session()->has('_flash_token')) {
                        $request->session()->flash('_flash_token', uniqid('fl_', true));
                    }
                    return $request->session()->get('_flash_token');
                },
            ],
            // Shared global CMS data for footer & nav
            'globalKontakCms' => function () {
                try {
                    $cms = app(CmsContentService::class);
                    return $cms->firstItem('kontak-lld');
                } catch (\Throwable $e) {
                    return [];
                }
            },
        ];
    }
}
