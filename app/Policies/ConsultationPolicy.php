<?php

namespace App\Policies;

use App\Enums\ConsultationStatus;
use App\Enums\Role;
use App\Models\Consultation;
use App\Models\User;

class ConsultationPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->role === Role::Veterinario;
    }

    public function view(User $user, Consultation $consultation): bool
    {
        return $user->role === Role::Veterinario;
    }

    public function create(User $user): bool
    {
        return $user->role === Role::Veterinario;
    }

    public function update(User $user, Consultation $consultation): bool
    {
        return $user->role === Role::Veterinario
            && $consultation->vet_id === $user->id
            && $consultation->status === ConsultationStatus::Abierta;
    }

    public function close(User $user, Consultation $consultation): bool
    {
        return $this->update($user, $consultation);
    }

    public function addNote(User $user, Consultation $consultation): bool
    {
        return $user->role === Role::Veterinario;
    }

    public function addAttachment(User $user, Consultation $consultation): bool
    {
        return $user->role === Role::Veterinario;
    }
}
