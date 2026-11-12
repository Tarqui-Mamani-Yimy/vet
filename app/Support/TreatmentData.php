<?php

namespace App\Support;

use App\Models\Treatment;

class TreatmentData
{
    /** @return array<string, mixed> */
    public static function make(Treatment $treatment): array
    {
        return [
            'id' => $treatment->id,
            'consultation_id' => $treatment->consultation_id,
            'medication_id' => $treatment->medication_id,
            'medication_name' => $treatment->medication_name,
            'active_ingredient' => $treatment->active_ingredient,
            'dose_mg' => $treatment->dose_mg === null ? null : (float) $treatment->dose_mg,
            'dose_volume' => $treatment->dose_volume === null ? null : (float) $treatment->dose_volume,
            'dose_volume_unit' => $treatment->volume_unit,
            'route' => $treatment->route->value,
            'route_label' => $treatment->route->label(),
            'frequency' => $treatment->frequency,
            'duration_days' => $treatment->duration_days,
            'instructions' => $treatment->instructions,
            'is_manual' => $treatment->is_manual,
            'allergy_confirmed' => $treatment->allergy_confirmed,
            'vet' => ['id' => $treatment->vet->id, 'name' => $treatment->vet->name],
            'created_at' => $treatment->created_at?->toISOString(),
            'prescription_url' => route('prescriptions.show', $treatment),
        ];
    }
}
