<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $nama_lengkap
 * @property string $nik
 * @property string|null $alamat
 * @property string $status_ekonomi
 * @property string $titik_pemberdayaan
 * @property string $penanggung_jawab
 * @property int $tahun_program
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property Carbon|null $deleted_at
 */
#[Fillable([
    'nama_lengkap',
    'nik',
    'alamat',
    'status_ekonomi',
    'titik_pemberdayaan',
    'penanggung_jawab',
    'tahun_program',
])]
class Beneficiary extends Model
{
    use SoftDeletes;

    protected function casts(): array
    {
        return [
            'tahun_program' => 'integer',
        ];
    }

    /**
     * Sensor NIK untuk tampilan publik.
     * Contoh: 3578123456781234 -> 3578********1234
     */
    public function getNikSensorAttribute(): string
    {
        $nik = $this->nik;

        if (strlen($nik) <= 8) {
            return str_repeat('*', strlen($nik));
        }

        return substr($nik, 0, 4) . str_repeat('*', strlen($nik) - 8) . substr($nik, -4);
    }
}
