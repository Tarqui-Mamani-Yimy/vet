<?php

namespace App\Enums;

enum ConcentrationUnit: string
{
    case MgMl = 'mg_ml';
    case MgUnidad = 'mg_unidad';

    public function label(): string
    {
        return match ($this) {
            self::MgMl => 'mg/ml',
            self::MgUnidad => 'mg/unidad',
        };
    }

    public function volumeUnit(): string
    {
        return $this === self::MgMl ? 'ml' : 'unidad';
    }
}
