<?php

namespace Database\Factories;

use App\Enums\ProductType;
use App\Enums\Species;
use App\Models\Vaccine;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Vaccine> */
class VaccineFactory extends Factory
{
    public function definition(): array
    {
        return [
            'name' => fake()->word(),
            'laboratory' => fake()->company(),
            'product_type' => ProductType::Vacuna,
            'species' => [Species::Canino->value],
            'doses_count' => 2,
            'interval_days' => 28,
            'requires_booster' => false,
            'is_active' => true,
        ];
    }
}
