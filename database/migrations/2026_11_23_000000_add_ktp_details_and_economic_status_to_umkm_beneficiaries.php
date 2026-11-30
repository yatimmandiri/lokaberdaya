<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('umkm_beneficiaries', function (Blueprint $table): void {
            $table->string('nik', 16)->nullable();
            $table->string('birth_place')->nullable();
            $table->date('birth_date')->nullable();
            $table->enum('gender', ['laki-laki', 'perempuan'])->nullable();
            $table->text('address')->nullable();
            $table->string('rt', 10)->nullable();
            $table->string('rw', 10)->nullable();
            $table->string('village')->nullable();
            $table->string('district')->nullable();
            $table->string('regency')->nullable();
            $table->string('province')->nullable();
            $table->string('postal_code', 10)->nullable();
            $table->enum('economic_status', ['rendah', 'menengah', 'tinggi'])->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('umkm_beneficiaries', function (Blueprint $table): void {
            $table->dropColumn([
                'nik',
                'birth_place',
                'birth_date',
                'gender',
                'address',
                'rt',
                'rw',
                'village',
                'district',
                'regency',
                'province',
                'postal_code',
                'economic_status',
            ]);
        });
    }
};
