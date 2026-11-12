<?php

namespace App\Enums;

enum AdministrationRoute: string
{
    case Oral = 'oral';
    case Subcutanea = 'subcutanea';
    case Intramuscular = 'intramuscular';
    case Intravenosa = 'intravenosa';
    case Topica = 'topica';
    case Oftalmica = 'oftalmica';
    case Otica = 'otica';
    case Otra = 'otra';

    public function label(): string
    {
        return match ($this) {
            self::Oral => 'Oral',
            self::Intramuscular => 'Intramuscular',
            self::Subcutanea => 'Subcutánea',
            self::Intravenosa => 'Intravenosa',
            self::Topica => 'Tópica',
            self::Oftalmica => 'Oftálmica',
            self::Otica => 'Ótica',
            self::Otra => 'Otra',
        };
    }
}
