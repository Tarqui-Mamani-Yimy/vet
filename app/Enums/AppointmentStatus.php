<?php

namespace App\Enums;

enum AppointmentStatus: string
{
    case Programada = 'programada';
    case EnEspera = 'en_espera';
    case Cancelada = 'cancelada';
    case Atendida = 'atendida';

    public function label(): string
    {
        return match ($this) {
            self::Programada => 'Programada',
            self::EnEspera => 'En Espera',
            self::Cancelada => 'Cancelada',
            self::Atendida => 'Atendida',
        };
    }
}
