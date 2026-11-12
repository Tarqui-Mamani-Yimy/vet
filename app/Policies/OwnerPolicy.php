<?php

namespace App\Policies;

use App\Enums\Role;
use App\Models\Owner;
use App\Models\User;

class OwnerPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Owner $owner): bool
    {
        return true;
    }

    public function create(User $user): bool
    {
        return in_array($user->role, [Role::Administrador, Role::Recepcionista], true);
    }

    public function update(User $user, Owner $owner): bool
    {
        return $this->create($user);
    }
}
