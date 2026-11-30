<?php

namespace App\Models;

use App\Enums\PaymentMethod;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['charge_id', 'cash_session_id', 'method', 'amount', 'cash_received', 'paid_at', 'user_id'])]
class Payment extends Model
{
    protected function casts(): array
    {
        return ['method' => PaymentMethod::class, 'amount' => 'decimal:2', 'cash_received' => 'decimal:2', 'paid_at' => 'datetime'];
    }

    public function charge(): BelongsTo
    {
        return $this->belongsTo(Charge::class);
    }

    public function cashSession(): BelongsTo
    {
        return $this->belongsTo(CashSession::class);
    }

    public function receptionist(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
