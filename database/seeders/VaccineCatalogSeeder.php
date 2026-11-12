<?php

namespace Database\Seeders;

use App\Enums\ProductType;
use App\Models\Vaccine;
use Illuminate\Database\Seeder;

class VaccineCatalogSeeder extends Seeder
{
    public function run(): void
    {
        foreach ([
            ['Rabia canina', 'VetLab', ProductType::Vacuna, ['canino'], 1, 365, true],
            ['Polivalente canina', 'VetLab', ProductType::Vacuna, ['canino'], 3, 28, false],
            ['Tos de las perreras', 'VetLab', ProductType::Vacuna, ['canino'], 1, 365, true],
            ['Triple felina', 'VetLab', ProductType::Vacuna, ['felino'], 2, 28, true],
            ['Rabia felina', 'VetLab', ProductType::Vacuna, ['felino'], 1, 365, true],
            ['Desparasitación interna', 'VetLab', ProductType::Antiparasitario, ['canino', 'felino'], 1, 90, true],
        ] as [$name, $laboratory, $type, $species, $doses, $interval, $booster]) {
            Vaccine::query()->firstOrCreate(['name' => $name, 'laboratory' => $laboratory], [
                'product_type' => $type,
                'species' => $species,
                'doses_count' => $doses,
                'interval_days' => $interval,
                'requires_booster' => $booster,
                'is_active' => true,
            ]);
        }
    }
}
