<?php

namespace App\Enums;

enum Species: string
{
    case Canino = 'canino';
    case Felino = 'felino';
    case Ave = 'ave';
    case Roedor = 'roedor';
    case Reptil = 'reptil';
    case Otro = 'otro';

    public function label(): string
    {
        return match ($this) {
            self::Canino => 'Canino',
            self::Felino => 'Felino',
            self::Ave => 'Ave',
            self::Roedor => 'Roedor',
            self::Reptil => 'Reptil',
            self::Otro => 'Otro',
        };
    }
}
