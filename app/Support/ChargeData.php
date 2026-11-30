<?php

namespace App\Support;

use App\Models\Charge;

class ChargeData
{
    /** @return array<string,mixed> */
    public static function make(Charge $charge): array
    {
        $charge->loadMissing('consultation.pet.owner', 'items', 'payments.receptionist', 'discountAuthorizedBy');
        $consultation = $charge->consultation;

        return ['id' => $charge->id, 'consultation_id' => $charge->consultation_id,
            'pet' => ['id' => $consultation->pet->id, 'name' => $consultation->pet->name],
            'owner' => ['id' => $consultation->pet->owner->id, 'full_name' => $consultation->pet->owner->full_name, 'email' => $consultation->pet->owner->email],
            'items' => $charge->items->map(fn ($item): array => ['service_id' => $item->service_id, 'service_name' => $item->service_name,
                'unit_price' => $item->unit_price, 'quantity' => $item->quantity, 'line_total' => $item->line_total])->all(),
            'subtotal' => $charge->subtotal, 'discount_amount' => $charge->discount_amount, 'discount_reason' => $charge->discount_reason,
            'discount_authorized_by' => $charge->discountAuthorizedBy ? ['id' => $charge->discountAuthorizedBy->id, 'name' => $charge->discountAuthorizedBy->name] : null,
            'total' => $charge->total, 'paid_total' => $charge->paid_total, 'balance' => $charge->balance,
            'payment_status' => $consultation->payment_status->value, 'payment_status_label' => $consultation->payment_status->label(),
            'payments' => $charge->payments->map(fn ($payment): array => ['id' => $payment->id, 'method' => $payment->method->value,
                'method_label' => $payment->method->label(), 'amount' => $payment->amount, 'cash_received' => $payment->cash_received,
                'change' => $payment->cash_received === null ? null : number_format(((int) round((float) $payment->cash_received * 100) - (int) round((float) $payment->amount * 100)) / 100, 2, '.', ''),
                'paid_at' => $payment->paid_at?->toIso8601String(),
                'receptionist' => ['id' => $payment->receptionist->id, 'name' => $payment->receptionist->name]])->all(),
            'created_at' => $charge->created_at?->toIso8601String(), 'receipt_url' => route('charges.receipt', $charge)];
    }
}
