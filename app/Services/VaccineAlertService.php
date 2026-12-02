<?php

namespace App\Services;

use App\Enums\PetStatus;
use App\Enums\VaccineAlertStatus;
use App\Models\Pet;
use App\Models\VaccineApplication;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Carbon;

class VaccineAlertService
{
    /** @return list<array{vaccine_id: int, vaccine_name: string, next_dose_date: string, status: string, status_label: string, days: int, reminder_sent_at: string|null}> */
    public function forPet(Pet $pet): array
    {
        $today = Carbon::today();

        return $this->dueApplications($pet)->map(function (VaccineApplication $application) use ($today): array {
            $date = $application->next_dose_date;
            $status = $date->lt($today) ? VaccineAlertStatus::Vencida : VaccineAlertStatus::Proxima;

            return [
                'vaccine_id' => $application->vaccine_id,
                'vaccine_name' => $application->vaccine->name,
                'next_dose_date' => $date->toDateString(),
                'status' => $status->value,
                'status_label' => $status->label(),
                'days' => (int) $today->diffInDays($date, false),
                'reminder_sent_at' => $application->reminder_sent_at?->toIso8601String(),
            ];
        })->values()->all();
    }

    /**
     * Latest application of each vaccine of an active pet whose next dose is overdue
     * or due within the next 30 days, most urgent first.
     *
     * @return Collection<int, VaccineApplication>
     */
    public function dueApplications(Pet $pet): Collection
    {
        if ($pet->status !== PetStatus::Activo) {
            return new Collection;
        }

        $applications = $pet->relationLoaded('vaccineApplications')
            ? $pet->vaccineApplications->sortBy([['applied_at', 'desc'], ['id', 'desc']])->unique('vaccine_id')
            : $pet->vaccineApplications()->with('vaccine')->orderByDesc('applied_at')->orderByDesc('id')->get()->unique('vaccine_id');
        $limit = Carbon::today()->addDays(30);

        return $applications
            ->filter(fn (VaccineApplication $application): bool => $application->next_dose_date !== null && $application->next_dose_date->lte($limit))
            ->sortBy([['next_dose_date', 'asc'], ['id', 'asc']])
            ->values();
    }
}
