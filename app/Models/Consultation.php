<?php

namespace App\Models;

use App\Enums\ConsultationStatus;
use App\Enums\DiagnosisType;
use App\Enums\PaymentStatus;
use Database\Factories\ConsultationFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

#[Fillable(['pet_id', 'appointment_id', 'vet_id', 'status', 'payment_status', 'reason', 'anamnesis', 'weight', 'temperature', 'heart_rate', 'respiratory_rate', 'physical_exam', 'diagnosis', 'diagnosis_type', 'closed_at'])]
class Consultation extends Model
{
    /** @use HasFactory<ConsultationFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return [
            'status' => ConsultationStatus::class,
            'payment_status' => PaymentStatus::class,
            'diagnosis_type' => DiagnosisType::class,
            'weight' => 'decimal:2',
            'temperature' => 'decimal:1',
            'closed_at' => 'datetime',
        ];
    }

    public function pet(): BelongsTo
    {
        return $this->belongsTo(Pet::class);
    }

    public function appointment(): BelongsTo
    {
        return $this->belongsTo(Appointment::class);
    }

    public function vet(): BelongsTo
    {
        return $this->belongsTo(User::class, 'vet_id');
    }

    public function notes(): HasMany
    {
        return $this->hasMany(ConsultationNote::class);
    }

    public function attachments(): HasMany
    {
        return $this->hasMany(Attachment::class);
    }

    public function treatments(): HasMany
    {
        return $this->hasMany(Treatment::class);
    }

    public function services(): HasMany
    {
        return $this->hasMany(ConsultationService::class);
    }

    public function vaccineApplications(): HasMany
    {
        return $this->hasMany(VaccineApplication::class);
    }

    public function charge(): HasOne
    {
        return $this->hasOne(Charge::class);
    }
}
