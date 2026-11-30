<?php

namespace App\Services;

use App\Enums\PetStatus;
use App\Mail\VaccineReminderMail;
use App\Models\VaccineApplication;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;

/**
 * Emails owners about boosters due soon: the latest application of each vaccine
 * (same rule as VaccineAlertService) of an active pet, due from today up to
 * DAYS_AHEAD days, never reminded before. One email per pet.
 */
class VaccineReminderService
{
    public const DAYS_AHEAD = 3;

    /**
     * @return int Number of emails queued.
     */
    public function send(): int
    {
        $today = Carbon::today();
        $due = VaccineApplication::query()
            ->whereNull('reminder_sent_at')
            ->whereNotNull('next_dose_date')
            ->whereBetween('next_dose_date', [$today->toDateString(), $today->copy()->addDays(self::DAYS_AHEAD)->toDateString()])
            ->whereHas('pet', fn (Builder $query) => $query->where('status', PetStatus::Activo))
            ->whereNotExists(fn ($query) => $query->select(DB::raw(1))->from('vaccine_applications as newer')
                ->whereColumn('newer.pet_id', 'vaccine_applications.pet_id')
                ->whereColumn('newer.vaccine_id', 'vaccine_applications.vaccine_id')
                ->where(fn ($newer) => $newer->whereColumn('newer.applied_at', '>', 'vaccine_applications.applied_at')
                    ->orWhere(fn ($sameDay) => $sameDay->whereColumn('newer.applied_at', 'vaccine_applications.applied_at')
                        ->whereColumn('newer.id', '>', 'vaccine_applications.id'))))
            ->with(['pet.owner', 'vaccine'])
            ->orderBy('next_dose_date')
            ->get();

        foreach ($due->groupBy('pet_id') as $applications) {
            $pet = $applications->first()->pet;
            Mail::to($pet->owner->email)->queue(new VaccineReminderMail($pet, $applications->values()));
            VaccineApplication::query()->whereKey($applications->modelKeys())->update(['reminder_sent_at' => now()]);
        }

        return $due->groupBy('pet_id')->count();
    }
}
