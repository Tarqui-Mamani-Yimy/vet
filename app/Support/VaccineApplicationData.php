<?php

namespace App\Support;

use App\Models\VaccineApplication;

class VaccineApplicationData
{
    /** @return array<string, mixed> */
    public static function make(VaccineApplication $application): array
    {
        return [
            'id' => $application->id,
            'vaccine' => [
                'id' => $application->vaccine->id,
                'name' => $application->vaccine->name,
                'product_type' => $application->vaccine->product_type->value,
                'product_type_label' => $application->vaccine->product_type->label(),
            ],
            'consultation_id' => $application->consultation_id,
            'lot_number' => $application->lot_number,
            'applied_at' => $application->applied_at?->toDateString(),
            'dose_number' => $application->dose_number,
            'next_dose_date' => $application->next_dose_date?->toDateString(),
            'scheme_complete' => $application->scheme_complete,
            'notes' => $application->notes,
            'vet' => ['id' => $application->vet->id, 'name' => $application->vet->name],
            'created_at' => $application->created_at?->toISOString(),
            'certificate_url' => route('vaccinations.certificate', $application),
        ];
    }
}
