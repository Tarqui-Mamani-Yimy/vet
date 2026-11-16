<?php

namespace App\Models;

use Database\Factories\ConsultationServiceFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['consultation_id', 'service_id', 'quantity'])]
class ConsultationService extends Model
{
    /** @use HasFactory<ConsultationServiceFactory> */
    use HasFactory;

    public function consultation(): BelongsTo
    {
        return $this->belongsTo(Consultation::class);
    }

    public function service(): BelongsTo
    {
        return $this->belongsTo(Service::class);
    }
}
