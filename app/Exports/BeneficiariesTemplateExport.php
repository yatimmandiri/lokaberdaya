<?php

namespace App\Exports;

use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\WithHeadings;

class BeneficiariesTemplateExport implements FromArray, WithHeadings
{
    /**
     * @return array<int, array<int, string>>
     */
    public function array(): array
    {
        // Template kosong, hanya header
        return [];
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
