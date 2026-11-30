<?php

namespace App\Http\Controllers;

use App\Enums\AuditAction;
use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AuditLogController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = [
            'user_id' => $request->query('user_id'),
            'module' => $request->query('module'),
            'action' => $request->query('action'),
            'from' => $request->query('from'),
            'to' => $request->query('to'),
            'failed_only' => $request->boolean('failed_only'),
        ];
        $logs = AuditLog::query()
            ->with('user:id,name,username')
            ->when($filters['user_id'], fn (Builder $query, string $userId) => $query->where('user_id', $userId))
            ->when($filters['module'], fn (Builder $query, string $module) => $query->where('module', $module))
            ->when($filters['action'], fn (Builder $query, string $action) => $query->where('action', $action))
            ->when($filters['from'], fn (Builder $query, string $date) => $query->whereDate('created_at', '>=', $date))
            ->when($filters['to'], fn (Builder $query, string $date) => $query->whereDate('created_at', '<=', $date))
            ->when($filters['failed_only'], fn (Builder $query) => $query->whereIn('action', [AuditAction::LoginFailed->value, AuditAction::LoginDeactivated->value]))
            ->latest('created_at')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (AuditLog $log): array => [
                'id' => $log->id,
                'created_at' => $log->created_at?->toISOString(),
                'user' => $log->user === null ? null : [
                    'id' => $log->user->id,
                    'name' => $log->user->name,
                    'username' => $log->user->username,
                ],
                'role' => $log->role,
                'module' => $log->module,
                'action' => $log->action,
                'action_label' => AuditAction::tryFrom($log->action)?->label() ?? $log->action,
                'description' => $log->description,
                'old_values' => $log->old_values,
                'new_values' => $log->new_values,
                'ip_address' => $log->ip_address,
            ]);

        return Inertia::render('Bitacora', [
            'logs' => $logs,
            'filters' => $filters,
            'users' => User::query()->orderBy('name')->get(['id', 'name']),
            'modules' => AuditLog::query()->distinct()->orderBy('module')->pluck('module'),
            'actions' => AuditAction::options(),
        ]);
    }
}
