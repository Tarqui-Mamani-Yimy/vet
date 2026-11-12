<?php

namespace App\Enums;

enum Sex: string
{
    case Macho = 'macho';
    case Hembra = 'hembra';

    public function label(): string
    {
        return match ($this) {
            self::Macho => 'Macho',
            self::Hembra => 'Hembra',
        };
    }
}
