<?php

namespace App\Support;

use App\Models\Program;
use App\Models\ProgramActivity;
use App\Models\UmkmBeneficiary;
use App\Models\UmkmRegion;
use Illuminate\Support\Collection;

class ProgramStats
{
    /**
     * Stats shown on a program page, calculated from current CMS data.
     *
     * @return array<int, array{id: int, program_id: int, label: string, value: string, icon: string, sort_order: int}>
     */
    public static function for(Program $program): array
    {
        $stats = [];
        $beneficiaries = self::beneficiaries($program);
        $locations = self::locations($program);

        if ($beneficiaries > 0) {
            $stats[] = [
                'id' => count($stats) + 1,
                'program_id' => $program->id,
                'label' => 'Penerima Manfaat',
                'value' => (string) $beneficiaries,
                'icon' => 'users',
                'sort_order' => count($stats),
            ];
        }

        if ($locations > 0) {
            $stats[] = [
                'id' => count($stats) + 1,
                'program_id' => $program->id,
                'label' => 'Titik Pemberdayaan',
                'value' => $locations.' '.($program->slug === 'umkm' ? 'Wilayah' : 'Kota'),
                'icon' => 'building',
                'sort_order' => count($stats),
            ];
        }

        if ($program->slug !== 'umkm') {
            $harvest = self::harvestTons($program);

            if ($harvest > 0) {
                $stats[] = [
                    'id' => count($stats) + 1,
                    'program_id' => $program->id,
                    'label' => 'Hasil Panen',
                    'value' => self::formatNumber($harvest).' Ton',
                    'icon' => 'wheat',
                    'sort_order' => count($stats),
                ];
            } else {
                $landArea = self::landAreaHectares($program);

                if ($landArea > 0) {
                    $stats[] = [
                        'id' => count($stats) + 1,
                        'program_id' => $program->id,
                        'label' => 'Luas Lahan',
                        'value' => self::formatNumber($landArea).' Ha',
                        'icon' => 'tree-pine',
                        'sort_order' => count($stats),
                    ];
                }
            }
        }

        return $stats;
    }

    public static function beneficiaries(Program $program): int
    {
        if ($program->slug === 'umkm') {
            return UmkmBeneficiary::query()->count();
        }

        return (int) self::activities($program)
            ->sum(fn (ProgramActivity $activity): int => self::countDetailValue($activity->detail_items, 'Jumlah PM'));
    }

    public static function locations(Program $program): int
    {
        if ($program->slug === 'umkm') {
            return UmkmRegion::query()->count();
        }

        return self::activities($program)->count();
    }

    private static function harvestTons(Program $program): float
    {
        return self::activities($program)
            ->sum(fn (ProgramActivity $activity): float => self::sumDetailValue($activity->detail_items, 'Total Hasil Panen'));
    }

    private static function landAreaHectares(Program $program): float
    {
        $squareMeters = 0.0;

        foreach (self::activities($program) as $activity) {
            foreach (self::detailItems($activity->detail_items) as $item) {
                if (! preg_match('/Luasan\s*Lahan\s*:\s*(\d[\d.,]*)\s*(m²|m2|ha)?/iu', $item, $matches)) {
                    continue;
                }

                $value = self::numericValue($matches[1]);
                $unit = strtolower($matches[2] ?? '');

                $squareMeters += $unit === 'ha' ? $value * 10000 : $value;
            }
        }

        return $squareMeters / 10000;
    }

    /**
     * @return Collection<int, ProgramActivity>
     */
    private static function activities(Program $program)
    {
        return $program->relationLoaded('activities')
            ? $program->activities
            : $program->activities()->get();
    }

    private static function countDetailValue(mixed $detailItems, string $label): int
    {
        return (int) self::sumDetailValue($detailItems, $label);
    }

    private static function sumDetailValue(mixed $detailItems, string $label): float
    {
        return collect(self::detailItems($detailItems))
            ->sum(function (string $item) use ($label): float {
                $pattern = '/'.preg_quote($label, '/').'\s*:\s*(\d[\d.,]*)/iu';

                return preg_match($pattern, $item, $matches)
                    ? self::numericValue($matches[1])
                    : 0.0;
            });
    }

    /**
     * @return array<int, string>
     */
    private static function detailItems(mixed $detailItems): array
    {
        if (! is_array($detailItems)) {
            return [];
        }

        return collect($detailItems)
            ->filter(fn ($item): bool => is_string($item))
            ->values()
            ->all();
    }

    private static function numericValue(string $value): float
    {
        return (float) str_replace(['.', ','], ['', '.'], $value);
    }

    private static function formatNumber(float $value): string
    {
        return rtrim(rtrim(number_format($value, 2, ',', '.'), '0'), ',');
    }
}
