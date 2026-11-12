<?php

namespace App\Enums;

enum PetStatus: string
{
    case Activo = 'activo';
    case Fallecido = 'fallecido';
    case Baja = 'baja';

    public function label(): string
    {
        return match ($this) {
            self::Activo => 'Activo',
            self::Fallecido => 'Fallecido',
            self::Baja => 'Baja',
        };
    }
}
