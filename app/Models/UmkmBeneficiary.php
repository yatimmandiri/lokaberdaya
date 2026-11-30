<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'umkm_region_id',
    'name',
    'business',
    'nik',
    'birth_place',
    'birth_date',
    'gender',
    'address',
    'rt',
    'rw',
    'village',
    'district',
    'regency',
    'province',
    'postal_code',
    'economic_status',
    'sort_order',
])]
class UmkmBeneficiary extends Model
{
    public const array GENDERS = ['laki-laki', 'perempuan'];

    public const array ECONOMIC_STATUSES = ['rendah', 'menengah', 'tinggi'];

    protected function casts(): array
    {
        return [
            'birth_date' => 'date:Y-m-d',
            'sort_order' => 'integer',
        ];
    }

    public function region(): BelongsTo
    {
        return $this->belongsTo(UmkmRegion::class, 'umkm_region_id');
    }
}
