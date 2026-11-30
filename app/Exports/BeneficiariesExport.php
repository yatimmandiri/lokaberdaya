<?php

namespace App\Exports;

use App\Models\Beneficiary;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;

class BeneficiariesExport implements FromCollection, WithHeadings
{
    public function collection(): Collection
    {
        return Beneficiary::query()
            ->orderBy('tahun_program', 'desc')
            ->orderBy('nama_lengkap')
            ->get([
                'nama_lengkap',
                'nik',
                'alamat',
                'status_ekonomi',
                'titik_pemberdayaan',
                'penanggung_jawab',
                'tahun_program',
            ]);
    }

    /**
     * @return array<int, string>
     */
    public function headings(): array
    {
        return [
            'nama_lengkap',
            'nik',
            'alamat',
            'status_ekonomi',
            'titik_pemberdayaan',
            'penanggung_jawab',
            'tahun_program',
        ];
    }
}
