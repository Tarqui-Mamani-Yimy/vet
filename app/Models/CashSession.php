<?php

namespace App\Models;

use App\Enums\CashSessionStatus;
use Database\Factories\CashSessionFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['user_id', 'status', 'opened_at', 'closed_at', 'opening_amount', 'opening_amount_usd', 'cash_payments_total', 'expected_cash', 'counted_cash', 'counted_cash_usd', 'difference', 'difference_usd', 'justification'])]
class CashSession extends Model
{
    /** @use HasFactory<CashSessionFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return [
            'status' => CashSessionStatus::class,
            'opened_at' => 'datetime',
            'closed_at' => 'datetime',
            'opening_amount' => 'decimal:2',
            'cash_payments_total' => 'decimal:2',
            'expected_cash' => 'decimal:2',
            'counted_cash' => 'decimal:2',
            'difference' => 'decimal:2',
            'opening_amount_usd' => 'decimal:2',
            'counted_cash_usd' => 'decimal:2',
            'difference_usd' => 'decimal:2',
        ];
    }

    public function receptionist(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    public function counts(): HasMany
    {
        return $this->hasMany(CashCount::class);
    }

    public function hasDollars(): bool
    {
        return $this->opening_amount_usd !== null;
    }
}
