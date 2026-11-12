<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Throwable;

class BinanceP2PClient
{
    public function average(string $side): ?float
    {
        try {
            $response = Http::timeout(10)->post('https://p2p.binance.com/bapi/c2c/v2/friendly/c2c/adv/search', [
                'asset' => 'USDT', 'fiat' => 'BOB', 'tradeType' => $side, 'page' => 1, 'rows' => 10,
            ]);
            if (! $response->successful()) {
                return null;
            }
            $prices = collect($response->json('data', []))->pluck('adv.price')->filter(fn ($price): bool => is_numeric($price))->map(fn ($price): float => (float) $price);

            return $prices->isEmpty() ? null : $prices->avg();
        } catch (Throwable) {
            return null;
        }
    }
}
