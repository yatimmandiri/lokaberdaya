<?php

namespace App\Models;

use App\Models\Concerns\ResolvesImageUrls;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'program_id',
    'city',
    'category',
    'image_path',
    'detail_items',
    'long_description',
    'intervention_title',
    'intervention_description',
    'testimonial_quote',
    'testimonial_author',
    'testimonial_image_path',
    'sort_order',
])]
class ProgramActivity extends Model
{
    use ResolvesImageUrls;

    protected $appends = ['image_url', 'testimonial_image_url'];

    protected function casts(): array
    {
        return [
            'detail_items' => 'array',
            'sort_order' => 'integer',
        ];
    }

    public function program(): BelongsTo
    {
        return $this->belongsTo(Program::class);
    }

    public function getImageUrlAttribute(): ?string
    {
        return $this->resolveImageUrl($this->image_path);
    }

    public function getTestimonialImageUrlAttribute(): ?string
    {
        return $this->resolveImageUrl($this->testimonial_image_path);
    }
}
