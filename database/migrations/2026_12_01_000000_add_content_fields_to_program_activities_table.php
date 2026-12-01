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
        Schema::table('program_activities', function (Blueprint $table) {
            $table->string('intervention_title')->nullable()->after('long_description');
            $table->longText('intervention_description')->nullable()->after('intervention_title');
            $table->longText('testimonial_quote')->nullable()->after('intervention_description');
            $table->string('testimonial_author')->nullable()->after('testimonial_quote');
            $table->string('testimonial_image_path')->nullable()->after('testimonial_author');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('program_activities', function (Blueprint $table) {
            $table->dropColumn([
                'intervention_title',
                'intervention_description',
                'testimonial_quote',
                'testimonial_author',
                'testimonial_image_path',
            ]);
        });
    }
};
