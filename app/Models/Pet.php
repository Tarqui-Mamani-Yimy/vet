<?php

namespace App\Models;

use App\Enums\PetStatus;
use App\Enums\Sex;
use App\Enums\Species;
use Carbon\Carbon;
use Database\Factories\PetFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

#[Fillable(['owner_id', 'name', 'species', 'breed', 'sex', 'birth_date', 'color', 'distinguishing_marks', 'is_sterilized', 'status', 'status_reason', 'status_date', 'current_weight'])]
class Pet extends Model
{
    /** @use HasFactory<PetFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return [
            'species' => Species::class,
            'sex' => Sex::class,
            'status' => PetStatus::class,
            'birth_date' => 'date',
            'status_date' => 'date',
            'is_sterilized' => 'boolean',
            'current_weight' => 'decimal:2',
        ];
    }

    public function owner(): BelongsTo
    {
        return $this->belongsTo(Owner::class);
    }

    public function medicalRecord(): HasOne
    {
        return $this->hasOne(MedicalRecord::class);
    }

    public function photos(): HasMany
    {
        return $this->hasMany(PetPhoto::class);
    }

    public function appointments(): HasMany
    {
        return $this->hasMany(Appointment::class);
    }

    public function consultations(): HasMany
    {
        return $this->hasMany(Consultation::class);
    }

    public function backgroundEntries(): HasMany
    {
        return $this->hasMany(BackgroundEntry::class);
    }

    public function vaccineApplications(): HasMany
    {
        return $this->hasMany(VaccineApplication::class);
    }

    protected function ageLabel(): Attribute
    {
        return Attribute::get(function (): string {
            $age = Carbon::parse($this->birth_date)->diff(now());

            if ($age->y > 0) {
                return $age->y.' '.($age->y === 1 ? 'año' : 'años');
            }

            if ($age->m > 0) {
                return $age->m.' '.($age->m === 1 ? 'mes' : 'meses');
            }

            return max(1, $age->d).' '.($age->d === 1 ? 'día' : 'días');
        });
    }
}
