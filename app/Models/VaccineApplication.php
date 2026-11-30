<?php

namespace App\Models;

use Database\Factories\VaccineApplicationFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['pet_id', 'vaccine_id', 'consultation_id', 'lot_number', 'applied_at', 'dose_number', 'next_dose_date', 'scheme_complete', 'vet_id', 'notes', 'reminder_sent_at'])]
class VaccineApplication extends Model
{
    /** @use HasFactory<VaccineApplicationFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return ['applied_at' => 'date', 'next_dose_date' => 'date', 'dose_number' => 'integer', 'scheme_complete' => 'boolean', 'reminder_sent_at' => 'datetime'];
    }

    public function pet(): BelongsTo
    {
        return $this->belongsTo(Pet::class);
    }

    public function vaccine(): BelongsTo
    {
        return $this->belongsTo(Vaccine::class);
    }

    public function consultation(): BelongsTo
    {
        return $this->belongsTo(Consultation::class);
    }

    public function vet(): BelongsTo
    {
        return $this->belongsTo(User::class, 'vet_id');
    }
}
