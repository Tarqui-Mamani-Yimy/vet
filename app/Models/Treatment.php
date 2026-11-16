<?php

namespace App\Models;

use App\Enums\AdministrationRoute;
use Database\Factories\TreatmentFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['consultation_id', 'medication_id', 'medication_name', 'active_ingredient', 'dose_mg', 'dose_volume', 'volume_unit', 'route', 'frequency', 'duration_days', 'instructions', 'is_manual', 'allergy_confirmed', 'vet_id'])]
class Treatment extends Model
{
    /** @use HasFactory<TreatmentFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return ['dose_mg' => 'decimal:2', 'dose_volume' => 'decimal:2', 'route' => AdministrationRoute::class, 'is_manual' => 'boolean', 'allergy_confirmed' => 'boolean'];
    }

    public function consultation(): BelongsTo
    {
        return $this->belongsTo(Consultation::class);
    }

    public function medication(): BelongsTo
    {
        return $this->belongsTo(Medication::class);
    }

    public function vet(): BelongsTo
    {
        return $this->belongsTo(User::class, 'vet_id');
    }

    public function notes(): HasMany
    {
        return $this->hasMany(ConsultationNote::class);
    }
}
