<?php

namespace App\Http\Controllers;

use App\Enums\AppointmentStatus;
use App\Enums\AuditAction;
use App\Enums\PetStatus;
use App\Enums\Role;
use App\Http\Requests\CancelAppointmentRequest;
use App\Http\Requests\RegisterArrivalRequest;
use App\Http\Requests\RescheduleAppointmentRequest;
use App\Http\Requests\StoreAppointmentRequest;
use App\Http\Requests\StoreWalkInRequest;
use App\Mail\AppointmentMail;
use App\Models\Appointment;
use App\Models\Pet;
use App\Models\User;
use App\Services\AppointmentScheduler;
use App\Services\AuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AppointmentController extends Controller
{
    public function index(Request $request, AppointmentScheduler $scheduler): Response
    {
        $filters = $request->validate([
            'date' => ['nullable', 'date'],
            'vet_id' => ['nullable', 'integer', Rule::exists('users', 'id')->where('role', Role::Veterinario->value)],
            'pet_id' => ['nullable', 'integer'],
            'reason' => ['nullable', 'string', 'max:255'],
        ]);
        $date = $filters['date'] ?? now()->toDateString();
        $vetId = $filters['vet_id'] ?? ($request->user()->role === Role::Veterinario ? $request->user()->id : null);
        $appointments = Appointment::query()->with(['pet.owner', 'vet'])
            ->whereDate('scheduled_date', $date)
            ->when($vetId !== null, fn ($query) => $query->where('vet_id', $vetId))
            ->orderBy('scheduled_time')->orderBy('id')->get()
            ->map(fn (Appointment $appointment): array => $this->appointmentData($appointment));

        return Inertia::render('Agenda', [
            'appointments' => $appointments,
            'vets' => $this->vets(),
            'filters' => ['date' => $date, 'vet_id' => $vetId],
            'slots' => $vetId === null ? [] : $scheduler->availableSlots((int) $vetId, $date),
            'preselected' => $this->preselectedAppointment($request->user(), $filters),
        ]);
    }

    /**
     * Pet and reason to prefill the new-appointment form, e.g. when coming from the pending vaccines list.
     *
     * @param  array{pet_id?: int|null, reason?: string|null}  $filters
     * @return array{pet: array{id: int, name: string, species_label: string, owner: array{id: int, full_name: string}}, reason: string|null}|null
     */
    private function preselectedAppointment(User $user, array $filters): ?array
    {
        if (! in_array($user->role, [Role::Administrador, Role::Recepcionista], true) || empty($filters['pet_id'])) {
            return null;
        }
        $pet = Pet::query()->with('owner')->where('status', PetStatus::Activo)->find($filters['pet_id']);
        if ($pet === null) {
            return null;
        }

        return [
            'pet' => [
                'id' => $pet->id, 'name' => $pet->name, 'species_label' => $pet->species->label(),
                'owner' => ['id' => $pet->owner->id, 'full_name' => $pet->owner->full_name],
            ],
            'reason' => $filters['reason'] ?? null,
        ];
    }

    public function availableSlots(Request $request, AppointmentScheduler $scheduler): JsonResponse
    {
        $data = $request->validate([
            'vet_id' => ['required', 'integer', Rule::exists('users', 'id')->where('role', Role::Veterinario->value)],
            'date' => ['required', 'date', 'after_or_equal:today'],
        ]);

        return response()->json(['slots' => $scheduler->availableSlots((int) $data['vet_id'], $data['date'])]);
    }

    public function store(StoreAppointmentRequest $request, AppointmentScheduler $scheduler, AuditLogger $auditLogger): RedirectResponse
    {
        $data = $request->validated();
        $appointment = $scheduler->schedule([
            'pet_id' => (int) $data['pet_id'], 'vet_id' => (int) $data['vet_id'],
            'date' => $data['date'], 'time' => $data['time'], 'reason' => $data['reason'],
        ]);
        $auditLogger->log($request->user(), 'citas', AuditAction::Create, 'Registró una cita.', newValues: [
            'appointment_id' => $appointment->id, 'pet_id' => $appointment->pet_id, 'vet_id' => $appointment->vet_id,
            'scheduled_date' => $appointment->scheduled_date->toDateString(), 'scheduled_time' => $appointment->scheduled_time,
        ]);

        Mail::to($appointment->pet->owner->email)->queue(new AppointmentMail($appointment, AppointmentMail::CONFIRMED));

        return to_route('agenda')->with('success', 'Cita registrada correctamente.');
    }

    public function reschedule(RescheduleAppointmentRequest $request, Appointment $appointment, AppointmentScheduler $scheduler, AuditLogger $auditLogger): RedirectResponse
    {
        $oldValues = ['vet_id' => $appointment->vet_id, 'scheduled_date' => $appointment->scheduled_date->toDateString(), 'scheduled_time' => $appointment->scheduled_time];
        $data = $request->validated();
        $appointment = $scheduler->reschedule($appointment, [
            'vet_id' => (int) $data['vet_id'], 'date' => $data['date'], 'time' => $data['time'],
        ]);
        $auditLogger->log($request->user(), 'citas', AuditAction::Reschedule, 'Reprogramó una cita.', $oldValues,
            ['vet_id' => $appointment->vet_id, 'scheduled_date' => $appointment->scheduled_date->toDateString(), 'scheduled_time' => $appointment->scheduled_time]);

        Mail::to($appointment->pet->owner->email)->queue(new AppointmentMail($appointment, AppointmentMail::RESCHEDULED));

        return to_route('agenda')->with('success', 'Cita reprogramada correctamente.');
    }

    public function cancel(CancelAppointmentRequest $request, Appointment $appointment, AppointmentScheduler $scheduler, AuditLogger $auditLogger): RedirectResponse
    {
        $oldValues = ['status' => $appointment->status->value];
        $appointment = $scheduler->cancel($appointment, $request->validated('reason'));
        $auditLogger->log($request->user(), 'citas', AuditAction::Cancel, 'Canceló una cita.', $oldValues,
            ['status' => $appointment->status->value, 'reason' => $appointment->cancellation_reason]);

        return to_route('agenda')->with('success', 'Cita cancelada correctamente.');
    }

    public function arrival(RegisterArrivalRequest $request, Appointment $appointment, AppointmentScheduler $scheduler, AuditLogger $auditLogger): RedirectResponse
    {
        $appointment = $scheduler->arrive($appointment);
        $auditLogger->log($request->user(), 'citas', AuditAction::Arrival, 'Registró la llegada de un paciente.',
            ['status' => AppointmentStatus::Programada->value],
            ['status' => $appointment->status->value, 'arrived_at' => $appointment->arrived_at?->toISOString()]);

        return to_route('queue')->with('success', 'Llegada registrada correctamente.');
    }

    public function walkIn(StoreWalkInRequest $request, AppointmentScheduler $scheduler, AuditLogger $auditLogger): RedirectResponse
    {
        $data = $request->validated();
        $appointment = $scheduler->walkIn([
            'pet_id' => (int) $data['pet_id'], 'vet_id' => (int) $data['vet_id'], 'reason' => $data['reason'],
        ]);
        $auditLogger->log($request->user(), 'citas', AuditAction::Create, 'Registró una atención sin cita.', newValues: [
            'appointment_id' => $appointment->id, 'pet_id' => $appointment->pet_id,
            'vet_id' => $appointment->vet_id, 'is_walk_in' => true,
        ]);

        return to_route('queue')->with('success', 'Atención sin cita registrada correctamente.');
    }

    /** @return list<array{id:int,name:string}> */
    private function vets(): array
    {
        return User::query()->where('role', Role::Veterinario->value)->where('is_active', true)
            ->orderBy('name')->get(['id', 'name'])->map(fn (User $vet): array => ['id' => $vet->id, 'name' => $vet->name])->all();
    }

    /** @return array<string, mixed> */
    private function appointmentData(Appointment $appointment): array
    {
        return [
            'id' => $appointment->id,
            'pet' => ['id' => $appointment->pet->id, 'name' => $appointment->pet->name,
                'species_label' => $appointment->pet->species->label(), 'status' => $appointment->pet->status->value],
            'owner' => ['id' => $appointment->pet->owner->id, 'full_name' => $appointment->pet->owner->full_name,
                'phone' => $appointment->pet->owner->phone],
            'vet' => ['id' => $appointment->vet->id, 'name' => $appointment->vet->name],
            'scheduled_date' => $appointment->scheduled_date->toDateString(), 'scheduled_time' => substr((string) $appointment->scheduled_time, 0, 5),
            'reason' => $appointment->reason, 'status' => $appointment->status->value,
            'status_label' => $appointment->status->label(), 'arrived_at' => $appointment->arrived_at?->toISOString(),
            'is_walk_in' => $appointment->is_walk_in, 'cancellation_reason' => $appointment->cancellation_reason,
        ];
    }
}
