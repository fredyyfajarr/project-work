<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('permohonan_surat', function (Blueprint $table) {
            if (! Schema::hasColumn('permohonan_surat', 'tanggal_pengajuan')) {
                $table->date('tanggal_pengajuan')->nullable()->after('keperluan');
            }
            if (! Schema::hasColumn('permohonan_surat', 'mengajukan_dana')) {
                $table->boolean('mengajukan_dana')->default(false)->after('tanggal_pengajuan');
            }
            if (! Schema::hasColumn('permohonan_surat', 'nominal_diajukan')) {
                $table->unsignedBigInteger('nominal_diajukan')->nullable()->after('mengajukan_dana');
            }
            if (! Schema::hasColumn('permohonan_surat', 'keterangan_dana')) {
                $table->string('keterangan_dana', 255)->nullable()->after('nominal_diajukan');
            }
            if (! Schema::hasColumn('permohonan_surat', 'status_dana')) {
                $table->string('status_dana', 30)->default('tidak_ada')->after('keterangan_dana');
            }
            if (! Schema::hasColumn('permohonan_surat', 'nominal_disetujui')) {
                $table->unsignedBigInteger('nominal_disetujui')->nullable()->after('status_dana');
            }
            if (! Schema::hasColumn('permohonan_surat', 'tanggal_penyerahan_uang')) {
                $table->date('tanggal_penyerahan_uang')->nullable()->after('nominal_disetujui');
            }
            if (! Schema::hasColumn('permohonan_surat', 'bukti_penyerahan_uang')) {
                $table->string('bukti_penyerahan_uang', 255)->nullable()->after('tanggal_penyerahan_uang');
            }
            if (! Schema::hasColumn('permohonan_surat', 'catatan_dana_admin')) {
                $table->text('catatan_dana_admin')->nullable()->after('bukti_penyerahan_uang');
            }
        });

        // Backfill tanggal_pengajuan dari created_at untuk data lama
        DB::table('permohonan_surat')
            ->whereNull('tanggal_pengajuan')
            ->whereNotNull('created_at')
            ->get(['id', 'created_at'])
            ->each(function ($row) {
                DB::table('permohonan_surat')
                    ->where('id', $row->id)
                    ->update(['tanggal_pengajuan' => substr((string) $row->created_at, 0, 10)]);
            });
    }

    public function down(): void
    {
        Schema::table('permohonan_surat', function (Blueprint $table) {
            foreach ([
                'catatan_dana_admin',
                'bukti_penyerahan_uang',
                'tanggal_penyerahan_uang',
                'nominal_disetujui',
                'status_dana',
                'keterangan_dana',
                'nominal_diajukan',
                'mengajukan_dana',
                'tanggal_pengajuan',
            ] as $col) {
                if (Schema::hasColumn('permohonan_surat', $col)) {
                    $table->dropColumn($col);
                }
            }
        });
    }
};
