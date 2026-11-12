<?php

namespace App\Policies;

use App\Enums\PetStatus;
use App\Enums\Role;
use App\Models\Pet;
use App\Models\User;

class PetPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Pet $pet): bool
    {
        return true;
    }

    public function create(User $user): bool
    {
        return in_array($user->role, [Role::Administrador, Role::Recepcionista], true);
    }

    public function update(User $user, Pet $pet): bool
    {
        return $this->create($user);
    }

    public function changeStatus(User $user, Pet $pet, ?string $status): bool
    {
        if ($status === PetStatus::Fallecido->value) {
            return $user->role === Role::Veterinario;
        }

        return $status === PetStatus::Baja->value
            && in_array($user->role, [Role::Veterinario, Role::Recepcionista], true);
    }
}
