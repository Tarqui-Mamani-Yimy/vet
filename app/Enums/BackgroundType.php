<?php

namespace App\Enums;

enum BackgroundType: string
{
    case Alergia = 'alergia';
    case EnfermedadCronica = 'enfermedad_cronica';
    case Antecedente = 'antecedente';

    public function label(): string
    {
        return match ($this) {
            self::Alergia => 'Alergia',
            self::EnfermedadCronica => 'Enfermedad crónica',
            self::Antecedente => 'Antecedente',
        };
    }
}
