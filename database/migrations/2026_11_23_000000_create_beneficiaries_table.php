<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('beneficiaries', function (Blueprint $table) {
            $table->id();
            $table->string('nama_lengkap');
            $table->string('nik')->unique();
            $table->text('alamat')->nullable();
            $table->string('status_ekonomi');
            $table->string('titik_pemberdayaan');
            $table->string('penanggung_jawab');
            $table->unsignedInteger('tahun_program');
            $table->timestamps();
            $table->softDeletes();

            $table->index('tahun_program');
            $table->index('titik_pemberdayaan');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('beneficiaries');
    }
};
