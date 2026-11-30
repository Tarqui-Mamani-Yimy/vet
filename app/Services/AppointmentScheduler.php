<?php

namespace App\Services;

use App\Enums\AppointmentStatus;
use App\Enums\PetStatus;
use App\Models\Appointment;
use App\Models\Pet;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AppointmentScheduler
{
    private const CONFLICT_MESSAGE = 'El veterinario ya tiene una cita en ese horario.';

    private const INACTIVE_PET_MESSAGE = 'El paciente está registrado como fallecido o dado de baja y no puede recibir nuevas citas.';

    /** @param array{pet_id:int,vet_id:int,date:string,time:string,reason?:string} $data */
    public function schedule(array $data): Appointment
    {
        try {
            return DB::transaction(function () use ($data): Appointment {
                User::query()->lockForUpdate()->findOrFail($data['vet_id']);
                $pet = Pet::query()->lockForUpdate()->findOrFail($data['pet_id']);
                $this->ensureActive($pet);
                $this->ensureNotPast($data['date'], $data['time']);

                if ($this->conflicts($data['vet_id'], $data['date'], $data['time'])) {
                    throw ValidationException::withMessages(['time' => self::CONFLICT_MESSAGE]);
                }

                return Appointment::query()->create([
                    'pet_id' => $pet->id,
                    'vet_id' => $data['vet_id'],
                    'scheduled_date' => $data['date'],
                    'scheduled_time' => $data['time'],
                    'reason' => $data['reason'] ?? 'Consulta',
                    'status' => AppointmentStatus::Programada,
                ]);
            });
        } catch (QueryException $exception) {
            if ($this->isSlotConflict($exception)) {
                throw ValidationException::withMessages(['time' => self::CONFLICT_MESSAGE]);
            }

            throw $exception;
        }
    }

    /** @param array{vet_id:int,date:string,time:string} $data */
    public function reschedule(Appointment $appointment, array $data): Appointment
    {
        try {
            return DB::transaction(function () use ($appointment, $data): Appointment {
                User::query()->lockForUpdate()->findOrFail($data['vet_id']);
                $pet = Pet::query()->lockForUpdate()->findOrFail($appointment->pet_id);
                $lockedAppointment = Appointment::query()->lockForUpdate()->findOrFail($appointment->id);
                if ($lockedAppointment->status !== AppointmentStatus::Programada) {
                    throw ValidationException::withMessages(['time' => 'Solo se pueden reprogramar citas programadas.']);
                }
                $this->ensureActive($pet);
                $this->ensureNotPast($data['date'], $data['time']);

                if ($this->conflicts($data['vet_id'], $data['date'], $data['time'], $lockedAppointment->id)) {
                    throw ValidationException::withMessages(['time' => self::CONFLICT_MESSAGE]);
                }

                $lockedAppointment->update([
                    'vet_id' => $data['vet_id'],
                    'scheduled_date' => $data['date'],
                    'scheduled_time' => $data['time'],
                    'reminder_sent_at' => null,
                ]);

                return $lockedAppointment->refresh();
            });
        } catch (QueryException $exception) {
            if ($this->isSlotConflict($exception)) {
                throw ValidationException::withMessages(['time' => self::CONFLICT_MESSAGE]);
            }

            throw $exception;
        }
    }

    /** @return list<string> */
    public function availableSlots(int $vetId, string $date): array
    {
        $slots = [];
        for ($hour = 8; $hour < 18; $hour++) {
            foreach ([0, 30] as $minute) {
                $time = sprintf('%02d:%02d', $hour, $minute);
                if (($date !== now()->toDateString() || $time > now()->format('H:i'))
                    && ! $this->conflicts($vetId, $date, $time)) {
                    $slots[] = $time;
                }
            }
        }

        return $slots;
    }

    public function arrive(Appointment $appointment): Appointment
    {
        return DB::transaction(function () use ($appointment): Appointment {
            $pet = Pet::query()->lockForUpdate()->findOrFail($appointment->pet_id);
            $locked = Appointment::query()->lockForUpdate()->findOrFail($appointment->id);
            $this->ensureActive($pet);
            if ($locked->status !== AppointmentStatus::Programada || ! $locked->scheduled_date->isToday()) {
                throw ValidationException::withMessages([
                    'appointment' => 'Solo se puede registrar la llegada de citas programadas para hoy.',
                ]);
            }
            $locked->update(['status' => AppointmentStatus::EnEspera, 'arrived_at' => now()]);

            return $locked->refresh();
        });
    }

    /** @param array{pet_id:int,vet_id:int,reason:string} $data */
    public function walkIn(array $data): Appointment
    {
        return DB::transaction(function () use ($data): Appointment {
            User::query()->lockForUpdate()->findOrFail($data['vet_id']);
            $pet = Pet::query()->lockForUpdate()->findOrFail($data['pet_id']);
            $this->ensureActive($pet);

            $time = now()->format('H:i:s');
            while ($this->conflicts($data['vet_id'], now()->toDateString(), $time)) {
                $time = Carbon::createFromFormat('H:i:s', $time)->addSecond()->format('H:i:s');
            }

            return Appointment::query()->create([
                'pet_id' => $pet->id,
                'vet_id' => $data['vet_id'],
                'scheduled_date' => now()->toDateString(),
                'scheduled_time' => $time,
                'reason' => $data['reason'],
                'status' => AppointmentStatus::EnEspera,
                'arrived_at' => now(),
                'is_walk_in' => true,
            ]);
        });
    }

    public function cancel(Appointment $appointment, string $reason): Appointment
    {
        DB::transaction(function () use ($appointment, $reason): void {
            $locked = Appointment::query()->lockForUpdate()->findOrFail($appointment->id);
            if ($locked->status !== AppointmentStatus::Programada) {
                throw ValidationException::withMessages(['appointment' => 'Solo se pueden cancelar citas programadas.']);
            }
            $locked->update(['status' => AppointmentStatus::Cancelada, 'cancellation_reason' => $reason]);
        });

        return $appointment->refresh();
    }

    private function conflicts(int $vetId, string $date, string $time, ?int $except = null): bool
    {
        return Appointment::query()
            ->where('vet_id', $vetId)
            ->whereDate('scheduled_date', $date)
            ->whereTime('scheduled_time', $time)
            ->where('status', '!=', AppointmentStatus::Cancelada->value)
            ->when($except !== null, fn ($query) => $query->whereKeyNot($except))
            ->exists();
    }

    private function ensureActive(Pet $pet): void
    {
        if ($pet->status !== PetStatus::Activo) {
            throw ValidationException::withMessages(['pet_id' => self::INACTIVE_PET_MESSAGE]);
        }
    }

    private function ensureNotPast(string $date, string $time): void
    {
        if (Carbon::parse("{$date} {$time}")->lessThanOrEqualTo(now())) {
            throw ValidationException::withMessages(['time' => 'No se puede agendar en un horario pasado.']);
        }
    }

    private function isSlotConflict(QueryException $exception): bool
    {
        return str_contains($exception->getMessage(), 'appointments_vet_schedule_unique');
    }
}
