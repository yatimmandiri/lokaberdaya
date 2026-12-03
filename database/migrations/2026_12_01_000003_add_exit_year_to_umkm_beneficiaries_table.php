<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('umkm_beneficiaries', function (Blueprint $table): void {
            $table->unsignedSmallInteger('exit_year')->nullable()->after('recipient_year');
        });
    }

    public function down(): void
    {
        Schema::table('umkm_beneficiaries', function (Blueprint $table): void {
            $table->dropColumn('exit_year');
        });
    }
};
