<?php

namespace App\Http\Controllers;

use App\Enums\AppointmentStatus;
use App\Enums\ConsultationStatus;
use App\Enums\PetStatus;
use App\Enums\Role;
use App\Models\Appointment;
use App\Models\CashSession;
use App\Models\Charge;
use App\Models\Consultation;
use App\Models\Pet;
use App\Services\VaccineAlertService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request, VaccineAlertService $alerts): Response
    {
        $today = today();
        // A veterinarian sees their own day; everyone else sees the whole clinic.
        $vetId = $request->user()->role === Role::Veterinario ? $request->user()->id : null;
        $appointmentsToday = fn () => Appointment::query()->whereDate('scheduled_date', $today)
            ->when($vetId !== null, fn ($query) => $query->where('vet_id', $vetId));
        $byStatus = array_map(fn (AppointmentStatus $status): array => ['status' => $status->value, 'label' => $status->label(),
            'count' => $appointmentsToday()->where('status', $status)->count()], AppointmentStatus::cases());
        $appointments = $appointmentsToday()->count();
        $attentionsQuery = Consultation::query()->whereDate('created_at', $today)
            ->when($vetId !== null, fn ($query) => $query->where('vet_id', $vetId));
        $attentions = ['total' => (clone $attentionsQuery)->count(), 'closed' => (clone $attentionsQuery)->where('status', ConsultationStatus::Cerrada)->count()];
        $petRecords = Pet::query()->where('status', PetStatus::Activo)->with(['owner', 'vaccineApplications.vaccine'])->get();
        $items = [];
        $overdue = 0;
        $dueToday = 0;
        foreach ($petRecords as $pet) {
            foreach ($alerts->forPet($pet) as $alert) {
                if ($alert['next_dose_date'] < $today->toDateString()) {
                    $overdue++;
                } elseif ($alert['next_dose_date'] === $today->toDateString()) {
                    $dueToday++;
                } else {
                    continue;
                }
                $items[] = ['pet' => ['id' => $pet->id, 'name' => $pet->name], 'owner' => ['full_name' => $pet->owner->full_name, 'phone' => $pet->owner->phone],
                    'vaccine_name' => $alert['vaccine_name'], 'next_dose_date' => $alert['next_dose_date'], 'status_label' => $alert['status_label']];
            }
        }
        $items = collect($items)->sortBy([['next_dose_date', 'asc'], ['pet.id', 'asc']])->take(10)->values()->all();
        $props = ['today' => $today->toDateString(), 'scope' => $vetId === null ? 'clinic' : 'own', 'appointments' => ['total' => $appointments, 'by_status' => $byStatus], 'attentions' => $attentions,
            'pendingVaccines' => ['overdue' => $overdue, 'due_today' => $dueToday, 'items' => $items]];
        if ($request->user()->role === Role::Administrador) {
            $props['cash'] = ['charged_total' => number_format((float) Charge::query()->whereDate('created_at', $today)->sum('total'), 2, '.', ''),
                'open_sessions' => CashSession::query()->where('status', 'abierta')->count()];
        }

        return Inertia::render('Dashboard', $props);
    }
}
