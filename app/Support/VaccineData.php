<?php

namespace App\Support;

use App\Models\Vaccine;

class VaccineData
{
    /** @return array<string, mixed> */
    public static function make(Vaccine $vaccine): array
    {
        return [
            'id' => $vaccine->id,
            'name' => $vaccine->name,
            'laboratory' => $vaccine->laboratory,
            'product_type' => $vaccine->product_type->value,
            'product_type_label' => $vaccine->product_type->label(),
            'species' => $vaccine->species,
            'species_labels' => array_map(fn ($species): string => $species->label(), $vaccine->speciesEnums()),
            'doses_count' => $vaccine->doses_count,
            'interval_days' => $vaccine->interval_days,
            'requires_booster' => $vaccine->requires_booster,
            'is_active' => $vaccine->is_active,
        ];
    }
}
