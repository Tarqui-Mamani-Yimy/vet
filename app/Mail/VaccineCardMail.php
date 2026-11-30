<?php

namespace App\Mail;

use App\Models\Pet;
use App\Support\ClinicSettings;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class VaccineCardMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public function __construct(public readonly Pet $pet) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Carnet de vacunas de '.$this->pet->name);
    }

    public function content(): Content
    {
        $this->pet->loadMissing('owner');

        return new Content(
            view: 'emails.vaccine-card',
            with: [
                'clinic' => ClinicSettings::make(),
                'pet' => $this->pet,
                'owner' => $this->pet->owner,
                'applications' => $this->pet->vaccineApplications()->with('vaccine')->orderByDesc('applied_at')->orderByDesc('id')->get(),
            ],
        );
    }
}
