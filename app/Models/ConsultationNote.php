<?php

namespace App\Models;

use App\Enums\NoteType;
use Database\Factories\ConsultationNoteFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['consultation_id', 'vet_id', 'treatment_id', 'type', 'body'])]
class ConsultationNote extends Model
{
    /** @use HasFactory<ConsultationNoteFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return ['type' => NoteType::class];
    }

    public function consultation(): BelongsTo
    {
        return $this->belongsTo(Consultation::class);
    }

    public function vet(): BelongsTo
    {
        return $this->belongsTo(User::class, 'vet_id');
    }

    public function treatment(): BelongsTo
    {
        return $this->belongsTo(Treatment::class);
    }
}
