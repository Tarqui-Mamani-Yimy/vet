<?php

namespace App\Models;

use App\Enums\ConcentrationUnit;
use Database\Factories\MedicationFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['active_ingredient', 'commercial_name', 'presentation', 'concentration', 'concentration_unit', 'dose_min_mg_kg', 'dose_max_mg_kg', 'is_active'])]
class Medication extends Model
{
    /** @use HasFactory<MedicationFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return ['concentration' => 'decimal:2', 'dose_min_mg_kg' => 'decimal:2', 'dose_max_mg_kg' => 'decimal:2', 'concentration_unit' => ConcentrationUnit::class, 'is_active' => 'boolean'];
    }

    public function treatments(): HasMany
    {
        return $this->hasMany(Treatment::class);
    }
}
