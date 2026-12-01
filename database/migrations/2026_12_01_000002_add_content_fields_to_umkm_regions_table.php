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
        Schema::table('umkm_regions', function (Blueprint $table) {
            $table->longText('long_description')->nullable()->after('description');
            $table->string('gallery_title')->nullable()->after('long_description');
            $table->text('gallery_description')->nullable()->after('gallery_title');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('umkm_regions', function (Blueprint $table) {
            $table->dropColumn([
                'long_description',
                'gallery_title',
                'gallery_description',
            ]);
        });
    }
};
