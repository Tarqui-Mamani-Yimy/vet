<?php

namespace App\Support;

use App\Models\Medication;

class MedicationData
{
    /** @return array{id: int, active_ingredient: string, commercial_name: ?string, presentation: string, concentration: float, concentration_unit: string, concentration_unit_label: string, dose_min_mg_kg: float, dose_max_mg_kg: float, is_active: bool} */
    public static function make(Medication $medication): array
    {
        return [
            'id' => $medication->id,
            'active_ingredient' => $medication->active_ingredient,
            'commercial_name' => $medication->commercial_name,
            'presentation' => $medication->presentation,
            'concentration' => (float) $medication->concentration,
            'concentration_unit' => $medication->concentration_unit->value,
            'concentration_unit_label' => $medication->concentration_unit->label(),
            'dose_min_mg_kg' => (float) $medication->dose_min_mg_kg,
            'dose_max_mg_kg' => (float) $medication->dose_max_mg_kg,
            'is_active' => $medication->is_active,
        ];
    }
}
