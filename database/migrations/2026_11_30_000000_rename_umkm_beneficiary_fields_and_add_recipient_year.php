<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('umkm_beneficiaries', function (Blueprint $table): void {
            $table->renameColumn('business', 'program');
        });

        Schema::table('umkm_beneficiaries', function (Blueprint $table): void {
            $table->dropColumn('economic_status');
            $table->enum('status', ['yatim', 'dhuafa'])->nullable()->after('program');
            $table->unsignedSmallInteger('recipient_year')->nullable()->after('status');
        });
    }

    public function down(): void
    {
        Schema::table('umkm_beneficiaries', function (Blueprint $table): void {
            $table->dropColumn(['status', 'recipient_year']);
        });

        Schema::table('umkm_beneficiaries', function (Blueprint $table): void {
            $table->renameColumn('program', 'business');
            $table->enum('economic_status', ['rendah', 'menengah', 'tinggi'])->nullable()->after('business');
        });
    }
};
