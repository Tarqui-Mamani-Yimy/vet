<?php

namespace App\Mail;

use App\Models\Appointment;
use App\Support\ClinicSettings;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class AppointmentMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public const CONFIRMED = 'confirmada';

    public const RESCHEDULED = 'reprogramada';

    public const REMINDER = 'recordatorio';

    public function __construct(public readonly Appointment $appointment, public readonly string $kind) {}

    public function envelope(): Envelope
    {
        $petName = $this->appointment->pet->name;

        return new Envelope(subject: match ($this->kind) {
            self::RESCHEDULED => "Cita reprogramada para {$petName}",
            self::REMINDER => "Recordatorio: cita de {$petName} mañana",
            default => "Cita confirmada para {$petName}",
        });
    }

    public function content(): Content
    {
        $appointment = $this->appointment->loadMissing(['pet.owner', 'vet']);

        return new Content(
            view: 'emails.appointment',
            with: [
                'clinic' => ClinicSettings::make(),
                'owner' => $appointment->pet->owner,
                'petName' => $appointment->pet->name,
                'date' => $appointment->scheduled_date->format('d/m/Y'),
                'time' => substr((string) $appointment->scheduled_time, 0, 5),
                'vetName' => $appointment->vet->name,
                'reason' => $appointment->reason,
                'intro' => match ($this->kind) {
                    self::RESCHEDULED => 'La cita de '.$appointment->pet->name.' fue reprogramada. Estos son los nuevos datos:',
                    self::REMINDER => 'Te recordamos que '.$appointment->pet->name.' tiene una cita mañana:',
                    default => 'Confirmamos la cita de '.$appointment->pet->name.':',
                },
            ],
        );
    }
}
