<?php

namespace App\Enums;

/**
 * Cash currencies handled at the register. Bolivianos are always present;
 * dollars are an optional part of the float and never change with payments.
 */
enum Currency: string
{
    case Bob = 'BOB';
    case Usd = 'USD';

    public function label(): string
    {
        return match ($this) {
            self::Bob => 'Bolivianos',
            self::Usd => 'Dólares',
        };
    }

    public function symbol(): string
    {
        return match ($this) {
            self::Bob => 'Bs',
            self::Usd => 'US$',
        };
    }

    /**
     * Bills and coins in circulation, highest first, in cents.
     *
     * @return list<int>
     */
    public function denominationCents(): array
    {
        return match ($this) {
            self::Bob => [20000, 10000, 5000, 2000, 1000, 500, 200, 100, 50, 20, 10],
            self::Usd => [10000, 5000, 2000, 1000, 500, 200, 100],
        };
    }

    /**
     * @return list<array{currency: string, label: string, symbol: string, values: list<string>}>
     */
    public static function denominationOptions(): array
    {
        return array_map(fn (self $currency): array => [
            'currency' => $currency->value,
            'label' => $currency->label(),
            'symbol' => $currency->symbol(),
            'values' => array_map(fn (int $cents): string => self::formatCents($cents), $currency->denominationCents()),
        ], self::cases());
    }

    public static function formatCents(int $cents): string
    {
        return number_format($cents / 100, 2, '.', '');
    }
}
