<?php

namespace App\Support;

use App\Enums\Currency;
use App\Enums\PaymentMethod;
use App\Models\CashCount;
use App\Models\CashSession;
use Illuminate\Database\Eloquent\Collection as EloquentCollection;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class CashSessionData
{
    /** @return array<string,mixed> */
    public static function make(CashSession $session, ?Collection $groupedTotals = null): array
    {
        $totals = $groupedTotals?->get($session->id) ?? $session->payments()->selectRaw('method, SUM(amount) as total')->groupBy('method')->get()->keyBy('method');
        $payments = collect(PaymentMethod::cases())->map(fn (PaymentMethod $method): array => [
            'method' => $method->value, 'label' => $method->label(), 'total' => number_format((float) ($totals->get($method->value)?->total ?? 0), 2, '.', ''),
        ])->all();

        return ['id' => $session->id, 'status' => $session->status->value, 'status_label' => $session->status->label(),
            'opened_at' => $session->opened_at?->toIso8601String(), 'closed_at' => $session->closed_at?->toIso8601String(),
            'opening_amount' => $session->opening_amount, 'receptionist' => ['id' => $session->receptionist->id, 'name' => $session->receptionist->name],
            'totals_by_method' => $payments, 'cash_payments_total' => $session->cash_payments_total, 'expected_cash' => $session->expected_cash,
            'counted_cash' => $session->counted_cash, 'difference' => $session->difference, 'justification' => $session->justification,
            'currencies' => self::currencies($session)];
    }

    /** @param iterable<CashSession> $sessions
     * @return list<array<string,mixed>>
     */
    public static function makeMany(iterable $sessions): array
    {
        $sessions = EloquentCollection::make($sessions)->loadMissing('counts');
        $groupedTotals = DB::table('payments')->whereIn('cash_session_id', $sessions->pluck('id'))
            ->selectRaw('cash_session_id, method, SUM(amount) as total')->groupBy('cash_session_id', 'method')->get()
            ->groupBy('cash_session_id')->map(fn (Collection $rows) => $rows->keyBy('method'));

        return $sessions->map(fn (CashSession $session): array => self::make($session, $groupedTotals))->all();
    }

    /**
     * Per-currency summary: bolivianos always, dollars when the session opened with them.
     *
     * @return list<array{currency: string, label: string, symbol: string, opening: string, expected: string, counted: string|null, difference: string|null, opening_counts: list<array{denomination: string, quantity: int, subtotal: string}>, closing_counts: list<array{denomination: string, quantity: int, subtotal: string}>}>
     */
    private static function currencies(CashSession $session): array
    {
        $counts = $session->relationLoaded('counts') ? $session->counts : $session->counts()->get();
        $summaries = [self::currency($session, Currency::Bob, $session->opening_amount, $session->expected_cash, $session->counted_cash, $session->difference, $counts)];
        if ($session->hasDollars()) {
            $summaries[] = self::currency($session, Currency::Usd, $session->opening_amount_usd, $session->opening_amount_usd, $session->counted_cash_usd, $session->difference_usd, $counts);
        }

        return $summaries;
    }

    /**
     * @param  Collection<int, CashCount>  $counts
     * @return array{currency: string, label: string, symbol: string, opening: string, expected: string, counted: string|null, difference: string|null, opening_counts: list<array{denomination: string, quantity: int, subtotal: string}>, closing_counts: list<array{denomination: string, quantity: int, subtotal: string}>}
     */
    private static function currency(CashSession $session, Currency $currency, ?string $opening, ?string $expected, ?string $counted, ?string $difference, Collection $counts): array
    {
        $rows = fn (string $stage): array => $counts
            ->filter(fn (CashCount $count): bool => $count->stage === $stage && $count->currency === $currency)
            ->sortByDesc(fn (CashCount $count): float => (float) $count->denomination)
            ->map(fn (CashCount $count): array => [
                'denomination' => $count->denomination,
                'quantity' => $count->quantity,
                'subtotal' => Currency::formatCents((int) round((float) $count->denomination * 100) * $count->quantity),
            ])->values()->all();

        return [
            'currency' => $currency->value, 'label' => $currency->label(), 'symbol' => $currency->symbol(),
            'opening' => $opening ?? '0.00', 'expected' => $expected ?? '0.00', 'counted' => $counted, 'difference' => $difference,
            'opening_counts' => $rows(CashCount::STAGE_OPENING), 'closing_counts' => $rows(CashCount::STAGE_CLOSING),
        ];
    }
}
