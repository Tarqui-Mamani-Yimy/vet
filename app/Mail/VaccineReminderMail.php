<?php

namespace App\Mail;

use App\Models\Pet;
use App\Models\VaccineApplication;
use App\Support\ClinicSettings;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Collection;

class VaccineReminderMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    /**
     * @param  Collection<int, VaccineApplication>  $applications
     */
    public function __construct(public readonly Pet $pet, public readonly Collection $applications) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Recordatorio de vacunas de '.$this->pet->name);
    }

    public function content(): Content
    {
        $this->pet->loadMissing('owner');
        $this->applications->loadMissing('vaccine');

        return new Content(
            view: 'emails.vaccine-reminder',
            with: ['clinic' => ClinicSettings::make(), 'pet' => $this->pet, 'owner' => $this->pet->owner, 'applications' => $this->applications],
        );
    }
}
