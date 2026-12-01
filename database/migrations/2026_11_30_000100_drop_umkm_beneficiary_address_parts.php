<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * @var array<string, string>
     */
    private const array ADDRESS_PARTS = [
        'rt' => 'RT',
        'rw' => 'RW',
        'village' => 'Kelurahan',
        'district' => 'Kecamatan',
    ];

    public function up(): void
    {
        DB::table('umkm_beneficiaries')
            ->select(['id', 'address', ...array_keys(self::ADDRESS_PARTS)])
            ->orderBy('id')
            ->chunkById(100, function ($beneficiaries): void {
                foreach ($beneficiaries as $beneficiary) {
                    $address = $this->mergeAddress($beneficiary);

                    if ($address === $beneficiary->address) {
                        continue;
                    }

                    DB::table('umkm_beneficiaries')
                        ->where('id', $beneficiary->id)
                        ->update(['address' => $address]);
                }
            });

        Schema::table('umkm_beneficiaries', function (Blueprint $table): void {
            $table->dropColumn(array_keys(self::ADDRESS_PARTS));
        });
    }

    public function down(): void
    {
        Schema::table('umkm_beneficiaries', function (Blueprint $table): void {
            $table->string('rt', 10)->nullable()->after('address');
            $table->string('rw', 10)->nullable()->after('rt');
            $table->string('village')->nullable()->after('rw');
            $table->string('district')->nullable()->after('village');
        });
    }

    private function mergeAddress(object $beneficiary): ?string
    {
        $address = $beneficiary->address;
        $parts = [];

        foreach (self::ADDRESS_PARTS as $field => $label) {
            $value = $beneficiary->{$field};

            if ($value === null || $value === '') {
                continue;
            }

            if ($address !== null && str_contains($address, (string) $value)) {
                continue;
            }

            $parts[] = str_starts_with(strtoupper((string) $value), strtoupper($label))
                ? (string) $value
                : "{$label} {$value}";
        }

        if ($parts === []) {
            return $address;
        }

        return collect([$address, ...$parts])
            ->filter(fn ($part): bool => $part !== null && $part !== '')
            ->implode(', ');
    }
};
