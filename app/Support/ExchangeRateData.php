<?php

namespace App\Support;

use App\Models\ExchangeRate;

class ExchangeRateData
{
    /** @return array<string,string|null> */
    public static function make(ExchangeRate $rate): array
    {
        $previous = ExchangeRate::query()->whereDate('fetched_at', $rate->fetched_at->copy()->subDay()->toDateString())->orderByDesc('fetched_at')->first();
        $delta = $previous ? (float) $rate->rate - (float) $previous->rate : 0.0;
        $percent = $previous && (float) $previous->rate !== 0.0 ? $delta / (float) $previous->rate * 100 : 0.0;

        return ['buy_average' => $rate->buy_average, 'sell_average' => $rate->sell_average, 'rate' => $rate->rate,
            'fetched_at' => $rate->fetched_at->toIso8601String(), 'variation' => number_format($delta, 2, '.', ''),
            'variation_percent' => number_format($percent, 2, '.', ''), 'previous_rate' => $previous?->rate];
    }
}
