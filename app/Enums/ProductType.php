<?php

namespace App\Enums;

enum ProductType: string
{
    case Vacuna = 'vacuna';
    case Antiparasitario = 'antiparasitario';

    public function label(): string
    {
        return match ($this) {
            self::Vacuna => 'Vacuna',
            self::Antiparasitario => 'Antiparasitario',
        };
    }
}
