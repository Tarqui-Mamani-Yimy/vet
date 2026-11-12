<?php

namespace App\Models;

use App\Enums\BackgroundType;
use Database\Factories\BackgroundEntryFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['pet_id', 'vet_id', 'type', 'description'])]
class BackgroundEntry extends Model
{
    /** @use HasFactory<BackgroundEntryFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return ['type' => BackgroundType::class];
    }

    public function pet(): BelongsTo
    {
        return $this->belongsTo(Pet::class);
    }

    public function vet(): BelongsTo
    {
        return $this->belongsTo(User::class, 'vet_id');
    }
}
