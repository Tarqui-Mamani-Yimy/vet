<?php

namespace App\Enums;

enum VaccineAlertStatus: string
{
    case Vencida = 'vencida';
    case Proxima = 'proxima';

    public function label(): string
    {
        return match ($this) {
            self::Vencida => 'Vencida',
            self::Proxima => 'Próxima',
        };
    }
}
