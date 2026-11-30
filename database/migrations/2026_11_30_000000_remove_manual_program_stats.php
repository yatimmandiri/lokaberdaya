<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Program stats are now calculated from activities and UMKM data, so the
     * manually entered values are no longer used.
     */
    public function up(): void
    {
        DB::table('program_stats')->delete();
    }

    public function down(): void
    {
        // The removed manual stats cannot be restored automatically.
    }
};
