<?php

namespace App\Exports;

use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;

/**
 * @phpstan-type TemplateRow array{nik: string, name: string, program: string, status: string, recipient_year: string, exit_year: string, birth_place: string, birth_date: string, gender: string, address: string, regency: string, province: string, postal_code: string}
 *
 * @implements FromCollection<int, TemplateRow>
 */
class UmkmBeneficiaryTemplateExport implements FromCollection, WithHeadings
{
    /**
     * @return Collection<int, TemplateRow>
     */
    public function collection(): Collection
    {
        return collect([
            [
                'nik' => '1234567890123456',
                'name' => 'Nama Contoh',
                'program' => 'Pendampingan UMKM',
                'status' => 'yatim',
                'recipient_year' => '2026',
                'exit_year' => '2027',
                'birth_place' => 'Surabaya',
                'birth_date' => '01/01/1990',
                'gender' => 'perempuan',
                'address' => 'Jl. Contoh No. 1, RT 001/RW 002, Kelurahan Contoh, Kecamatan Contoh',
                'regency' => 'Surabaya',
                'province' => 'Jawa Timur',
                'postal_code' => '60111',
            ],
        ]);
    }

    /**
     * @return list<string>
     */
    public function headings(): array
    {
        return [
            'NIK',
            'Nama',
            'Bidang Program',
            'Status',
            'Tahun Penerima',
            'Tahun Exit',
            'Tempat Lahir',
            'Tanggal Lahir',
            'Jenis Kelamin',
            'Alamat',
            'Kabupaten/Kota',
            'Provinsi',
            'Kode Pos (Opsional)',
        ];
    }
}
