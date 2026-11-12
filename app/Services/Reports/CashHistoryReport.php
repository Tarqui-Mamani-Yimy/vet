<?php

namespace App\Services\Reports;

use App\Enums\Role;
use App\Models\CashSession;
use App\Models\User;
use App\Support\CashSessionData;
use Illuminate\Support\Carbon;
use Illuminate\Validation\ValidationException;

class CashHistoryReport
{
    /** @return array{sessions:array,filters:array} */
    public function make(array $filters, ?User $user = null): array
    {
        if (! empty($filters['from']) && ! empty($filters['to']) && Carbon::parse($filters['from'])->diffInDays(Carbon::parse($filters['to'])) > 365) {
            throw ValidationException::withMessages(['to' => 'El rango de fechas no es válido (máximo 366 días).']);
        }
        $query = CashSession::query()->with('receptionist')
            ->when($user && $user->role !== Role::Administrador, fn ($q) => $q->where('user_id', $user->id))
            ->when($filters['from'] ?? null, fn ($q, $from) => $q->whereDate('opened_at', '>=', $from))
            ->when($filters['to'] ?? null, fn ($q, $to) => $q->whereDate('opened_at', '<=', $to))->latest('opened_at');

        return ['sessions' => CashSessionData::makeMany($query->get()),
            'filters' => ['from' => $filters['from'] ?? null, 'to' => $filters['to'] ?? null]];
    }
}
