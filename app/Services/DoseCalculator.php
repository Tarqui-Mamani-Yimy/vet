<?php

namespace App\Services;

use App\Models\Consultation;
use App\Models\Medication;

class DoseCalculator
{
    /** @return array{weight: float|null, min_mg: float|null, max_mg: float|null, min_volume: float|null, max_volume: float|null, volume_unit: string|null, message: string|null} */
    public function calculate(Consultation $consultation, Medication $medication): array
    {
        if ($consultation->weight === null) {
            return ['weight' => null, 'min_mg' => null, 'max_mg' => null, 'min_volume' => null, 'max_volume' => null, 'volume_unit' => null,
                'message' => 'Registre el peso del paciente en la consulta para calcular la dosis.'];
        }

        $weight = (float) $consultation->weight;
        $minMg = $weight * (float) $medication->dose_min_mg_kg;
        $maxMg = $weight * (float) $medication->dose_max_mg_kg;
        $concentration = (float) $medication->concentration;

        return [
            'weight' => $weight,
            'min_mg' => round($minMg, 2),
            'max_mg' => round($maxMg, 2),
            'min_volume' => round($minMg / $concentration, 2),
            'max_volume' => round($maxMg / $concentration, 2),
            'volume_unit' => $medication->concentration_unit->volumeUnit(),
            'message' => null,
        ];
    }
}
