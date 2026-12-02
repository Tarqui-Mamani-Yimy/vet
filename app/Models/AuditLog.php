<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use LogicException;

#[Fillable(['user_id', 'role', 'module', 'action', 'description', 'old_values', 'new_values', 'ip_address', 'created_at'])]
class AuditLog extends Model
{
    public const UPDATED_AT = null;

    public $timestamps = false;

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    protected function casts(): array
    {
        return [
            'old_values' => 'array',
            'new_values' => 'array',
            'created_at' => 'datetime',
        ];
    }

    protected function performUpdate(Builder $query): void
    {
        throw new LogicException('Audit log entries are immutable.');
    }

    protected function performDeleteOnModel(): void
    {
        throw new LogicException('Audit log entries are immutable.');
    }
}
