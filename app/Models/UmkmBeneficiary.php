<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'umkm_region_id',
    'name',
    'program',
    'nik',
    'birth_place',
    'birth_date',
    'gender',
    'address',
    'regency',
    'province',
    'postal_code',
    'status',
    'recipient_year',
    'exit_year',
    'sort_order',
])]
class UmkmBeneficiary extends Model
{
    public const array GENDERS = ['laki-laki', 'perempuan'];

    public const array STATUSES = ['yatim', 'dhuafa'];

    protected function casts(): array
    {
        return [
            'birth_date' => 'date:Y-m-d',
            'recipient_year' => 'integer',
            'exit_year' => 'integer',
            'sort_order' => 'integer',
        ];
    }

    public function region(): BelongsTo
    {
        return $this->belongsTo(UmkmRegion::class, 'umkm_region_id');
    }
}
