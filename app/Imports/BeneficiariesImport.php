<?php

namespace App\Imports;

use App\Models\Beneficiary;
use Maatwebsite\Excel\Concerns\ToModel;
use Maatwebsite\Excel\Concerns\WithHeadingRow;

class BeneficiariesImport implements ToModel, WithHeadingRow
{
    /** @var array<int, string> Baris yang dilewati karena duplikasi */
    public array $skipped = [];

    /** @var array<int, string> Baris error validasi format */
    public array $errors = [];

    /** @var array<string, bool> NIK yang sudah dibaca dalam proses import */
    protected array $seenNiks = [];

    /** @var int Jumlah data yang berhasil diimport */
    public int $importedCount = 0;

    /** @var int Posisi baris saat ini (baris 1 adalah heading) */
    protected int $currentRow = 1;

    public function model(array $row): ?Beneficiary
    {
        $this->currentRow++;

        $nik = isset($row['nik']) ? trim((string) $row['nik']) : '';
        $nama = isset($row['nama_lengkap']) ? trim((string) $row['nama_lengkap']) : '';

        // Lewati baris kosong
        if ($nik === '' && $nama === '') {
            return null;
        }

        // Validasi kolom mandatory
        if ($nik === '' || $nama === '') {
            $this->errors[] = "Baris {$this->currentRow}: Nama lengkap dan NIK wajib diisi.";
            return null;
        }

        // Cek duplikat NIK dalam file yang sama
        if (isset($this->seenNiks[$nik])) {
            $this->skipped[] = "Baris {$this->currentRow}: NIK {$nik} terduplikasi di dalam file Excel (dilewati).";
            return null;
        }

        // Cek duplikat NIK di database (termasuk soft-deleted)
        if (Beneficiary::withTrashed()->where('nik', $nik)->exists()) {
            $this->skipped[] = "Baris {$this->currentRow}: NIK {$nik} sudah terdaftar di database (dilewati).";
            return null;
        }

        $this->seenNiks[$nik] = true;
        $this->importedCount++;

        return new Beneficiary([
            'nama_lengkap'       => $nama,
            'nik'                => $nik,
            'alamat'             => isset($row['alamat']) && trim((string) $row['alamat']) !== '' ? trim((string) $row['alamat']) : null,
            'status_ekonomi'     => isset($row['status_ekonomi']) && trim((string) $row['status_ekonomi']) !== '' ? trim((string) $row['status_ekonomi']) : 'Rendah',
            'titik_pemberdayaan' => isset($row['titik_pemberdayaan']) ? trim((string) $row['titik_pemberdayaan']) : '',
            'penanggung_jawab'   => isset($row['penanggung_jawab']) ? trim((string) $row['penanggung_jawab']) : '',
            'tahun_program'      => isset($row['tahun_program']) && is_numeric($row['tahun_program']) ? (int) $row['tahun_program'] : (int) date('Y'),
        ]);
    }
}
