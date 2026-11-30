<?php

namespace App\Mail;

use App\Models\Treatment;
use App\Support\ClinicSettings;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class PrescriptionMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public function __construct(public readonly Treatment $treatment) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Receta de '.$this->treatment->consultation->pet->name.' — '.ClinicSettings::make()['name'],
        );
    }

    public function content(): Content
    {
        $treatment = $this->treatment->loadMissing(['consultation.pet.owner', 'vet', 'medication']);
        $dose = self::formatNumber((float) $treatment->dose_mg).' mg';
        if ($treatment->dose_volume !== null) {
            $dose .= ' ('.self::formatNumber((float) $treatment->dose_volume).' '.$treatment->volume_unit.')';
        }

        return new Content(
            view: 'emails.prescription',
            with: [
                'clinic' => ClinicSettings::make(),
                'treatment' => $treatment,
                'pet' => $treatment->consultation->pet,
                'owner' => $treatment->consultation->pet->owner,
                'vet' => $treatment->vet,
                'issuedAt' => $treatment->created_at?->format('d/m/Y'),
                'dose' => $dose,
                'route' => $treatment->route?->label() ?? '—',
                'activeIngredient' => $treatment->medication?->active_ingredient,
            ],
        );
    }

    private static function formatNumber(float $value): string
    {
        return rtrim(rtrim(number_format($value, 2, ',', '.'), '0'), ',');
    }
}
