<?php

namespace App\Models;

use App\Enums\Currency;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['cash_session_id', 'stage', 'currency', 'denomination', 'quantity'])]
class CashCount extends Model
{
    public const STAGE_OPENING = 'apertura';

    public const STAGE_CLOSING = 'cierre';

    protected function casts(): array
    {
        return [
            'currency' => Currency::class,
            'denomination' => 'decimal:2',
            'quantity' => 'integer',
        ];
    }

    public function cashSession(): BelongsTo
    {
        return $this->belongsTo(CashSession::class);
    }
}
