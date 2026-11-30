<?php

namespace App\Http\Controllers;

use App\Enums\AppointmentStatus;
use App\Enums\AuditAction;
use App\Http\Requests\StorePetRequest;
use App\Http\Requests\TransferPetRequest;
use App\Http\Requests\UpdatePetRequest;
use App\Http\Requests\UpdatePetStatusRequest;
use App\Models\Appointment;
use App\Models\Owner;
use App\Models\Pet;
use App\Services\AuditLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;

class PetController extends Controller
{
    public function store(StorePetRequest $request, Owner $owner, AuditLogger $auditLogger): RedirectResponse
    {
        $pet = DB::transaction(function () use ($request, $owner, $auditLogger): Pet {
            $pet = $owner->pets()->create($request->validated());
            $pet->medicalRecord()->create(['notes' => null]);
            $auditLogger->log($request->user(), 'mascotas', AuditAction::Create, 'Registró una mascota.', newValues: [
                'pet_id' => $pet->id, 'owner_id' => $owner->id, 'name' => $pet->name,
            ]);

            return $pet;
        });

        return to_route('owners.show', $owner)->with('success', 'Mascota registrada correctamente.');
    }

    public function update(UpdatePetRequest $request, Pet $pet, AuditLogger $auditLogger): RedirectResponse
    {
        $oldValues = $pet->only(['name', 'species', 'breed', 'sex', 'birth_date', 'color', 'distinguishing_marks', 'is_sterilized']);
        $pet->update($request->validated());
        $auditLogger->log($request->user(), 'mascotas', AuditAction::Update, 'Actualizó una mascota.', $oldValues, $pet->only(['name', 'species', 'breed', 'sex', 'birth_date', 'color', 'distinguishing_marks', 'is_sterilized']));

        return back()->with('success', 'Mascota actualizada correctamente.');
    }

    public function transfer(TransferPetRequest $request, Pet $pet, AuditLogger $auditLogger): RedirectResponse
    {
        $oldOwnerId = $pet->owner_id;
        $pet->update(['owner_id' => $request->validated('owner_id')]);
        $auditLogger->log($request->user(), 'mascotas', AuditAction::Transfer, 'Transfirió una mascota a otro propietario.',
            ['pet_id' => $pet->id, 'owner_id' => $oldOwnerId],
            ['pet_id' => $pet->id, 'owner_id' => $pet->owner_id]);

        return back()->with('success', 'Mascota transferida correctamente.');
    }

    public function updateStatus(UpdatePetStatusRequest $request, Pet $pet, AuditLogger $auditLogger): RedirectResponse
    {
        $data = $request->validated();
        DB::transaction(function () use ($request, $pet, $auditLogger, $data): void {
            $lockedPet = Pet::query()->lockForUpdate()->findOrFail($pet->id);
            $oldValues = ['status' => $lockedPet->status->value, 'status_reason' => $lockedPet->status_reason, 'status_date' => $lockedPet->status_date?->toDateString()];
            $lockedPet->update([
                'status' => $data['status'],
                'status_date' => $data['date'],
                'status_reason' => $data['reason'],
            ]);

            $appointments = Appointment::query()->where('pet_id', $lockedPet->id)
                ->where('status', AppointmentStatus::Programada->value)
                ->where(fn ($query) => $query->whereDate('scheduled_date', '>', now()->toDateString())
                    ->orWhere(fn ($query) => $query->whereDate('scheduled_date', now()->toDateString())->whereTime('scheduled_time', '>=', now()->format('H:i:s'))))
                ->lockForUpdate()->get();
            foreach ($appointments as $appointment) {
                $reason = 'Paciente registrado como '.$data['status'].': '.$data['reason'];
                $appointment->update(['status' => AppointmentStatus::Cancelada, 'cancellation_reason' => $reason]);
                $auditLogger->log($request->user(), 'citas', AuditAction::Cancel, 'Canceló una cita por cambio de estado del paciente.',
                    ['appointment_id' => $appointment->id, 'status' => AppointmentStatus::Programada->value],
                    ['appointment_id' => $appointment->id, 'status' => AppointmentStatus::Cancelada->value, 'reason' => $reason]);
            }

            $auditLogger->log($request->user(), 'mascotas', AuditAction::Status, 'Cambió el estado de una mascota.', $oldValues,
                ['status' => $lockedPet->status->value, 'status_reason' => $lockedPet->status_reason, 'status_date' => $lockedPet->status_date?->toDateString()]);
        });

        return back()->with('success', 'Estado de la mascota actualizado correctamente.');
    }
}
