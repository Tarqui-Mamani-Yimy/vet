<?php

namespace App\Services;

use App\Enums\PetStatus;
use App\Enums\VaccineAlertStatus;
use App\Models\Pet;
use App\Models\VaccineApplication;
use Illuminate\Support\Carbon;

class VaccineAlertService
{
    /** @return list<array{vaccine_id: int, vaccine_name: string, next_dose_date: string, status: string, status_label: string, days: int}> */
    public function forPet(Pet $pet): array
    {
        if ($pet->status !== PetStatus::Activo) {
            return [];
        }

        $applications = $pet->relationLoaded('vaccineApplications')
            ? $pet->vaccineApplications->sortBy([['applied_at', 'desc'], ['id', 'desc']])->unique('vaccine_id')
            : $pet->vaccineApplications()->with('vaccine')->orderByDesc('applied_at')->orderByDesc('id')->get()->unique('vaccine_id');
        $today = Carbon::today();
        $limit = $today->copy()->addDays(30);

        return $applications->filter(function (VaccineApplication $application) use ($today, $limit): bool {
            if ($application->next_dose_date === null) {
                return false;
            }

            return $application->next_dose_date->lt($today) || $application->next_dose_date->lte($limit);
        })->map(function (VaccineApplication $application) use ($today): array {
            $date = $application->next_dose_date;
            $status = $date->lt($today) ? VaccineAlertStatus::Vencida : VaccineAlertStatus::Proxima;

            return [
                'vaccine_id' => $application->vaccine_id,
                'vaccine_name' => $application->vaccine->name,
                'next_dose_date' => $date->toDateString(),
                'status' => $status->value,
                'status_label' => $status->label(),
                'days' => (int) $today->diffInDays($date, false),
            ];
        })->values()->all();
    }
}
