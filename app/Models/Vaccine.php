<?php

namespace App\Models;

use App\Enums\ProductType;
use App\Enums\Species;
use Database\Factories\VaccineFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['name', 'laboratory', 'product_type', 'species', 'doses_count', 'interval_days', 'requires_booster', 'is_active'])]
class Vaccine extends Model
{
    /** @use HasFactory<VaccineFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return ['product_type' => ProductType::class, 'species' => 'array', 'doses_count' => 'integer', 'interval_days' => 'integer', 'requires_booster' => 'boolean', 'is_active' => 'boolean'];
    }

    public function applications(): HasMany
    {
        return $this->hasMany(VaccineApplication::class);
    }

    /** @return list<Species> */
    public function speciesEnums(): array
    {
        return array_values(array_filter(array_map(fn (string $species): ?Species => Species::tryFrom($species), $this->species ?? [])));
    }
}
