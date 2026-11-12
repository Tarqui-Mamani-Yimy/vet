<?php

namespace App\Enums;

enum PaymentStatus: string
{
    case Pendiente = 'pendiente';
    case PagoParcial = 'pago_parcial';
    case Pagada = 'pagada';

    public function label(): string
    {
        return match ($this) {
            self::Pendiente => 'Pendiente',
            self::PagoParcial => 'Pago parcial',
            self::Pagada => 'Pagada',
        };
    }
}
