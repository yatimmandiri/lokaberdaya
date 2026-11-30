<?php

namespace App\Exports;

use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;

/**
 * @phpstan-type TemplateRow array{nik: string, name: string, business: string, economic_status: string, birth_place: string, birth_date: string, gender: string, address: string, rt: string, rw: string, village: string, district: string, regency: string, province: string, postal_code: string}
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
                'business' => 'Jajanan Pasar',
                'economic_status' => 'menengah',
                'birth_place' => 'Surabaya',
                'birth_date' => '01/01/1990',
                'gender' => 'perempuan',
                'address' => 'Jl. Contoh No. 1',
                'rt' => '001',
                'rw' => '002',
                'village' => 'Kelurahan Contoh',
                'district' => 'Kecamatan Contoh',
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
            'Bidang Usaha',
            'Status Ekonomi',
            'Tempat Lahir',
            'Tanggal Lahir',
            'Jenis Kelamin',
            'Alamat',
            'RT',
            'RW',
            'Kelurahan',
            'Kecamatan',
            'Kota/Kabupaten',
            'Provinsi',
            'Kode Pos',
        ];
    }
}
