<?php

namespace App\Enums;

enum NoteType: string
{
    case Evolucion = 'evolucion';
    case Aclaratoria = 'aclaratoria';

    public function label(): string
    {
        return match ($this) {
            self::Evolucion => 'Evolución',
            self::Aclaratoria => 'Aclaratoria',
        };
    }
}
