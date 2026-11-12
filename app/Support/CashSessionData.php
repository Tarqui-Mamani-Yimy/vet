<?php

namespace App\Support;

use App\Enums\PaymentMethod;
use App\Models\CashSession;

class CashSessionData
{
    /** @return array<string,mixed> */
    public static function make(CashSession $session): array
    {
        $totals = $session->payments()->selectRaw('method, SUM(amount) as total')->groupBy('method')->get()->keyBy('method');
        $payments = collect(PaymentMethod::cases())->map(fn (PaymentMethod $method): array => [
            'method' => $method->value, 'label' => $method->label(), 'total' => number_format((float) ($totals->get($method->value)->total ?? 0), 2, '.', ''),
        ])->all();

        return ['id' => $session->id, 'status' => $session->status->value, 'status_label' => $session->status->label(),
            'opened_at' => $session->opened_at?->toIso8601String(), 'closed_at' => $session->closed_at?->toIso8601String(),
            'opening_amount' => $session->opening_amount, 'receptionist' => ['id' => $session->receptionist->id, 'name' => $session->receptionist->name],
            'totals_by_method' => $payments, 'cash_payments_total' => $session->cash_payments_total, 'expected_cash' => $session->expected_cash,
            'counted_cash' => $session->counted_cash, 'difference' => $session->difference, 'justification' => $session->justification];
    }
}
