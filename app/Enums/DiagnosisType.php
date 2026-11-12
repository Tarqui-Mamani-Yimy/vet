<?php

namespace App\Enums;

enum DiagnosisType: string
{
    case Presuntivo = 'presuntivo';
    case Definitivo = 'definitivo';

    public function label(): string
    {
        return match ($this) {
            self::Presuntivo => 'Presuntivo',
            self::Definitivo => 'Definitivo',
        };
    }
}
