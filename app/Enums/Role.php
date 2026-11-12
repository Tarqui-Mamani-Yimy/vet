<?php

namespace App\Enums;

enum Role: string
{
    case Administrador = 'administrador';
    case Veterinario = 'veterinario';
    case Recepcionista = 'recepcionista';

    public function label(): string
    {
        return match ($this) {
            self::Administrador => 'Administrador',
            self::Veterinario => 'Médico Veterinario',
            self::Recepcionista => 'Recepcionista',
        };
    }
}
