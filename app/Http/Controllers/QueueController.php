<?php

namespace App\Http\Controllers;

use App\Enums\AppointmentStatus;
use App\Enums\Role;
use App\Models\Appointment;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class QueueController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'vet_id' => ['nullable', 'integer', Rule::exists('users', 'id')->where('role', Role::Veterinario->value)],
        ]);
        $vetId = $filters['vet_id'] ?? ($request->user()->role === Role::Veterinario ? $request->user()->id : null);
        $appointments = Appointment::query()->with(['pet.owner', 'vet'])
            ->where('status', AppointmentStatus::EnEspera->value)
            ->whereDate('scheduled_date', today())
            ->when($vetId !== null, fn ($query) => $query->where('vet_id', $vetId))
            ->orderBy('arrived_at')->orderBy('id')->get();
        $queue = $appointments->values()->map(function (Appointment $appointment, int $index): array {
            return [
                'id' => $appointment->id,
                'pet' => ['id' => $appointment->pet->id, 'name' => $appointment->pet->name,
                    'species_label' => $appointment->pet->species->label(), 'status' => $appointment->pet->status->value],
                'owner' => ['id' => $appointment->pet->owner->id, 'full_name' => $appointment->pet->owner->full_name,
                    'phone' => $appointment->pet->owner->phone],
                'vet' => ['id' => $appointment->vet->id, 'name' => $appointment->vet->name],
                'scheduled_date' => $appointment->scheduled_date->toDateString(),
                'scheduled_time' => substr((string) $appointment->scheduled_time, 0, 5),
                'reason' => $appointment->reason, 'status' => $appointment->status->value,
                'status_label' => $appointment->status->label(), 'arrived_at' => $appointment->arrived_at?->toIso8601String(),
                'is_walk_in' => $appointment->is_walk_in, 'cancellation_reason' => $appointment->cancellation_reason,
                'position' => $index + 1,
            ];
        });

        $vets = User::query()->where('role', Role::Veterinario->value)->where('is_active', true)
            ->orderBy('name')->get(['id', 'name'])->map(fn (User $vet): array => ['id' => $vet->id, 'name' => $vet->name])->all();

        return Inertia::render('Cola', [
            'queue' => $queue, 'vets' => $vets, 'filters' => ['vet_id' => $vetId],
            'canAddToQueue' => in_array($request->user()->role, [Role::Administrador, Role::Recepcionista], true),
        ]);
    }
}
