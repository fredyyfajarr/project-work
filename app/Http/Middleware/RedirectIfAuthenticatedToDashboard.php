<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class RedirectIfAuthenticatedToDashboard
{
    /**
     * Tentukan URL dashboard tujuan berdasarkan RBAC role pengguna saat ini.
     */
    public static function getDashboardUrlForUser($user): string
    {
        if (! $user) {
            return route('login');
        }

        $isAlumni = $user->role === 'alumni' || ($user->role === 'mahasiswa' && strtolower((string) $user->mahasiswa?->status) === 'lulus');

        if ($isAlumni) {
            return route('alumni.dashboard');
        }

        if ($user->role === 'mahasiswa') {
            return route('mahasiswa.dashboard');
        }

        // admin, ketua, staff (Viktor), staff_serang (Serang)
        return route('dashboard');
    }

    /**
     * Handle incoming request.
     * Jika user terotentikasi, admin / staf dapat bebas mengunjungi halaman publik untuk preview CMS & inspeksi layout.
     * Pengguna lain juga tetap dapat mengakses informasi resmi website tanpa diblokir.
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (Auth::check()) {
            $user = Auth::user();

            // Admin, Ketua, dan Staff selalu diizinkan melihat seluruh halaman publik (misal: tombol Kunjungi Halaman Asli di CMS)
            if (in_array($user->role, ['admin', 'ketua', 'staff', 'staff_serang']) || $request->has('preview')) {
                return $next($request);
            }

            // Halaman publik dapat dibaca oleh seluruh civitas akademika (mahasiswa & alumni)
            return $next($request);
        }

        return $next($request);
    }
}
