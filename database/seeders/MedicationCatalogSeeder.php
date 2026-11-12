<?php

namespace Database\Seeders;

use App\Enums\ConcentrationUnit;
use App\Models\Medication;
use Illuminate\Database\Seeder;

class MedicationCatalogSeeder extends Seeder
{
    public function run(): void
    {
        foreach ([
            ['Amoxicilina', 'Amoxicilina veterinaria', 'Suspensión oral', 50, ConcentrationUnit::MgMl, 10, 20],
            ['Cefalexina', 'Cefalexina veterinaria', 'Suspensión oral', 50, ConcentrationUnit::MgMl, 15, 30],
            ['Metronidazol', 'Metronidazol veterinario', 'Suspensión oral', 25, ConcentrationUnit::MgMl, 10, 20],
            ['Meloxicam', 'Meloxicam veterinario', 'Suspensión oral', 1.5, ConcentrationUnit::MgMl, 0.1, 0.2],
            ['Prednisolona', 'Prednisolona veterinaria', 'Tableta', 5, ConcentrationUnit::MgUnidad, 0.5, 1],
            ['Enrofloxacina', 'Enrofloxacina veterinaria', 'Tableta', 50, ConcentrationUnit::MgUnidad, 5, 10],
        ] as [$ingredient, $commercialName, $presentation, $concentration, $unit, $minimum, $maximum]) {
            Medication::query()->firstOrCreate(['active_ingredient' => $ingredient, 'presentation' => $presentation], [
                'commercial_name' => $commercialName,
                'concentration' => $concentration,
                'concentration_unit' => $unit,
                'dose_min_mg_kg' => $minimum,
                'dose_max_mg_kg' => $maximum,
                'is_active' => true,
            ]);
        }
    }
}
