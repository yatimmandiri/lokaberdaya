<?php

namespace App\Support;

use App\Models\Program;

class LandingStats
{
    /**
     * Quick stats for the landing page, calculated from current CMS data.
     *
     * @return array<int, array{value: string, label: string, icon: string}>
     */
    public static function get(): array
    {
        $programs = Program::query()
            ->where('is_active', true)
            ->with('activities')
            ->get();

        $beneficiaries = $programs->sum(fn (Program $program): int => ProgramStats::beneficiaries($program));
        $locations = $programs->sum(fn (Program $program): int => ProgramStats::locations($program));

        return [
            [
                'value' => (string) $beneficiaries,
                'label' => 'Penerima Manfaat',
                'icon' => 'users',
            ],
            [
                'value' => (string) $programs->count(),
                'label' => 'Program',
                'icon' => 'leaf',
            ],
            [
                'value' => (string) $locations,
                'label' => 'Titik Pemberdayaan',
                'icon' => 'building',
            ],
        ];
    }
}
