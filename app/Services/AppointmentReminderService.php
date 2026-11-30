<?php

namespace App\Services;

use App\Enums\AppointmentStatus;
use App\Mail\AppointmentMail;
use App\Models\Appointment;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Mail;

/**
 * Emails owners the day before each programmed appointment, once per appointment
 * (rescheduling clears the mark so the new date is reminded again).
 */
class AppointmentReminderService
{
    /**
     * @return int Number of emails queued.
     */
    public function send(): int
    {
        $appointments = Appointment::query()
            ->whereDate('scheduled_date', Carbon::tomorrow())
            ->where('status', AppointmentStatus::Programada)
            ->whereNull('reminder_sent_at')
            ->with('pet.owner')
            ->get();

        foreach ($appointments as $appointment) {
            Mail::to($appointment->pet->owner->email)->queue(new AppointmentMail($appointment, AppointmentMail::REMINDER));
            $appointment->update(['reminder_sent_at' => now()]);
        }

        return $appointments->count();
    }
}
