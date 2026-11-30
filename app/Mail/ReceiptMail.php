<?php

namespace App\Mail;

use App\Models\Charge;
use App\Support\ChargeData;
use App\Support\ClinicSettings;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ReceiptMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public function __construct(public readonly Charge $charge) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Comprobante de pago N.º '.str_pad((string) $this->charge->id, 6, '0', STR_PAD_LEFT));
    }

    public function content(): Content
    {
        $this->charge->loadMissing('consultation.pet.owner');

        return new Content(
            view: 'emails.receipt',
            with: [
                'clinic' => ClinicSettings::make(),
                'receipt' => ChargeData::make($this->charge),
                'owner' => $this->charge->consultation->pet->owner,
                'number' => str_pad((string) $this->charge->id, 6, '0', STR_PAD_LEFT),
                'money' => fn (string|float|null $amount): string => 'Bs '.number_format((float) $amount, 2, ',', '.'),
            ],
        );
    }
}
