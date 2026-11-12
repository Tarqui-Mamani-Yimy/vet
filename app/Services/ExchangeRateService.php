<?php

namespace App\Services;

use App\Models\ExchangeRate;

class ExchangeRateService
{
    public function __construct(private readonly BinanceP2PClient $client) {}

    public function refresh(bool $force = false): ?ExchangeRate
    {
        $latest = ExchangeRate::query()->latest('fetched_at')->first();
        if (! $force && $latest && $latest->fetched_at->gt(now()->subMinutes(10))) {
            return $latest;
        }
        $buy = $this->client->average('BUY');
        $sell = $this->client->average('SELL');
        if ($buy === null || $sell === null) {
            return $latest;
        }

        return ExchangeRate::query()->create(['buy_average' => number_format($buy, 2, '.', ''), 'sell_average' => number_format($sell, 2, '.', ''),
            'rate' => number_format(($buy + $sell) / 2, 2, '.', ''), 'fetched_at' => now()]);
    }
}
