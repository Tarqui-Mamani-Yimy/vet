<?php

namespace App\Services;

use App\Models\Pet;
use App\Models\Vaccine;
use Illuminate\Support\Carbon;

class NextDoseCalculator
{
    /** @return array{dose_number: int, next_dose_date: string|null, scheme_complete: bool, requires_manual_date: bool, message: string|null} */
    public function calculate(Pet $pet, Vaccine $vaccine, string $appliedAt): array
    {
        $doseNumber = $pet->vaccineApplications()->where('vaccine_id', $vaccine->id)->count() + 1;
        $needsNextDose = $doseNumber < $vaccine->doses_count || $vaccine->requires_booster;

        if (! $needsNextDose) {
            return ['dose_number' => $doseNumber, 'next_dose_date' => null, 'scheme_complete' => true, 'requires_manual_date' => false, 'message' => null];
        }

        if ($vaccine->interval_days === null) {
            return [
                'dose_number' => $doseNumber,
                'next_dose_date' => null,
                'scheme_complete' => false,
                'requires_manual_date' => true,
                'message' => 'La vacuna no tiene intervalo registrado. Ingrese la fecha de la próxima dosis manualmente.',
            ];
        }

        return [
            'dose_number' => $doseNumber,
            'next_dose_date' => Carbon::parse($appliedAt)->addDays($vaccine->interval_days)->toDateString(),
            'scheme_complete' => false,
            'requires_manual_date' => false,
            'message' => null,
        ];
    }
}
