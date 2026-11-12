<?php

namespace Database\Factories;

use App\Enums\ConcentrationUnit;
use App\Models\Medication;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Medication> */
class MedicationFactory extends Factory
{
    public function definition(): array
    {
        return [
            'active_ingredient' => fake()->word(),
            'commercial_name' => fake()->optional()->word(),
            'presentation' => 'Suspensión oral',
            'concentration' => 20,
            'concentration_unit' => ConcentrationUnit::MgMl,
            'dose_min_mg_kg' => 5,
            'dose_max_mg_kg' => 10,
            'is_active' => true,
        ];
    }
}
