<?php

namespace App\Support;

use App\Models\Beneficiary;
use App\Models\Program;

class LandingStats
{
    /**
     * Quick stats for the landing page, calculated from current CMS data
     * and the beneficiaries table.
     *
     * @return array<int, array{value: string, label: string, icon: string}>
     */
    public static function get(): array
    {
        $programs = Program::query()
            ->where('is_active', true)
            ->with('activities')
            ->get();

        // Combine beneficiary counts: CMS program data + dedicated beneficiaries table
        $programBeneficiaries = $programs->sum(fn (Program $program): int => ProgramStats::beneficiaries($program));
        $tableBeneficiaries = Beneficiary::count();
        $totalBeneficiaries = $programBeneficiaries + $tableBeneficiaries;

        // Locations: combine program locations + distinct titik_pemberdayaan
        $programLocations = $programs->sum(fn (Program $program): int => ProgramStats::locations($program));
        $tableLocations = Beneficiary::distinct('titik_pemberdayaan')->count('titik_pemberdayaan');
        $totalLocations = $programLocations + $tableLocations;

        return [
            [
                'value' => (string) $totalBeneficiaries,
                'label' => 'Penerima Manfaat',
                'icon' => 'users',
            ],
            [
                'value' => (string) $programs->count(),
                'label' => 'Program',
                'icon' => 'leaf',
            ],
            [
                'value' => (string) $totalLocations,
                'label' => 'Titik Pemberdayaan',
                'icon' => 'building',
            ],
        ];
    }
}
