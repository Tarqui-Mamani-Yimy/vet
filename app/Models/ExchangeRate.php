<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['buy_average', 'sell_average', 'rate', 'fetched_at'])]
class ExchangeRate extends Model
{
    protected function casts(): array
    {
        return ['buy_average' => 'decimal:2', 'sell_average' => 'decimal:2', 'rate' => 'decimal:2', 'fetched_at' => 'datetime'];
    }
}
