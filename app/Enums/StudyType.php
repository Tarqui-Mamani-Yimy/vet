<?php

namespace App\Enums;

enum StudyType: string
{
    case Laboratorio = 'laboratorio';
    case Radiografia = 'radiografia';
    case Ecografia = 'ecografia';
    case Otro = 'otro';

    public function label(): string
    {
        return match ($this) {
            self::Laboratorio => 'Laboratorio',
            self::Radiografia => 'Radiografía',
            self::Ecografia => 'Ecografía',
            self::Otro => 'Otro',
        };
    }
}
