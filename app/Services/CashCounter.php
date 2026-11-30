<?php

namespace App\Services;

use App\Enums\Currency;
use App\Models\CashSession;
use Illuminate\Validation\ValidationException;

/**
 * Parses denomination counts posted for a currency, validates them against the
 * bills and coins in circulation and totals them in integer cents.
 */
class CashCounter
{
    public const MAX_QUANTITY = 10000;

    /**
     * @param  mixed  $counts  Raw `counts.<currency>` input: denomination => quantity.
     * @return array{cents: int, rows: list<array{denomination: string, quantity: int}>}
     *
     * @throws ValidationException
     */
    public function count(Currency $currency, mixed $counts): array
    {
        if ($counts === null || $counts === '') {
            $counts = [];
        }
        if (! is_array($counts)) {
            throw ValidationException::withMessages(["counts.{$currency->value}" => 'El conteo de '.mb_strtolower($currency->label()).' no es válido.']);
        }

        $quantitiesByCents = [];
        foreach ($counts as $denomination => $quantity) {
            $cents = $this->denominationCents($currency, (string) $denomination);
            $parsedQuantity = filter_var($quantity, FILTER_VALIDATE_INT, ['options' => ['min_range' => 0, 'max_range' => self::MAX_QUANTITY]]);
            if ($parsedQuantity === false) {
                throw ValidationException::withMessages([
                    "counts.{$currency->value}.{$denomination}" => 'La cantidad debe ser un número entero entre 0 y '.self::MAX_QUANTITY.'.',
                ]);
            }
            $quantitiesByCents[$cents] = ($quantitiesByCents[$cents] ?? 0) + $parsedQuantity;
        }

        $rows = [];
        $total = 0;
        foreach ($currency->denominationCents() as $cents) {
            $quantity = $quantitiesByCents[$cents] ?? 0;
            if ($quantity > 0) {
                $rows[] = ['denomination' => Currency::formatCents($cents), 'quantity' => $quantity];
                $total += $cents * $quantity;
            }
        }

        return ['cents' => $total, 'rows' => $rows];
    }

    /**
     * @param  list<array{denomination: string, quantity: int}>  $rows
     */
    public function store(CashSession $session, string $stage, Currency $currency, array $rows): void
    {
        foreach ($rows as $row) {
            $session->counts()->create([
                'stage' => $stage,
                'currency' => $currency,
                'denomination' => $row['denomination'],
                'quantity' => $row['quantity'],
            ]);
        }
    }

    private function denominationCents(Currency $currency, string $denomination): int
    {
        $cents = is_numeric($denomination) ? (int) round((float) $denomination * 100) : null;
        if ($cents === null || ! in_array($cents, $currency->denominationCents(), true) || abs((float) $denomination * 100 - $cents) > 0.001) {
            $shown = is_numeric($denomination) ? number_format((float) $denomination, 2, ',', '.') : $denomination;

            throw ValidationException::withMessages([
                "counts.{$currency->value}" => "{$currency->symbol()} {$shown} no es una denominación válida.",
            ]);
        }

        return $cents;
    }
}
