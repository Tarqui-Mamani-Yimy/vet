<?php

namespace App\Models;

use App\Enums\AppointmentStatus;
use Database\Factories\AppointmentFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['pet_id', 'vet_id', 'scheduled_date', 'scheduled_time', 'reason', 'status', 'arrived_at', 'is_walk_in', 'cancellation_reason', 'reminder_sent_at'])]
class Appointment extends Model
{
    /** @use HasFactory<AppointmentFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return [
            'scheduled_date' => 'date',
            'status' => AppointmentStatus::class,
            'arrived_at' => 'datetime',
            'is_walk_in' => 'boolean',
            'reminder_sent_at' => 'datetime',
        ];
    }

    public function pet(): BelongsTo
    {
        return $this->belongsTo(Pet::class);
    }

    public function vet(): BelongsTo
    {
        return $this->belongsTo(User::class, 'vet_id');
    }

    public function consultations(): HasMany
    {
        return $this->hasMany(Consultation::class);
    }
}
