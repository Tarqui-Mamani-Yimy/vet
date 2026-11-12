<?php

namespace App\Policies;

use App\Enums\Role;
use App\Models\Appointment;
use App\Models\User;

class AppointmentPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Appointment $appointment): bool
    {
        return true;
    }

    public function create(User $user): bool
    {
        return in_array($user->role, [Role::Administrador, Role::Recepcionista], true);
    }

    public function update(User $user, Appointment $appointment): bool
    {
        return $this->create($user);
    }

    public function registerArrival(User $user, Appointment $appointment): bool
    {
        return $this->create($user);
    }

    public function createWalkIn(User $user): bool
    {
        return $this->create($user);
    }
}
