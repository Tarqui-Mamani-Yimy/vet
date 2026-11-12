<?php

namespace Database\Factories;

use App\Enums\PetStatus;
use App\Enums\Sex;
use App\Enums\Species;
use App\Models\Owner;
use App\Models\Pet;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Pet>
 */
class PetFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'owner_id' => Owner::factory(),
            'name' => fake()->firstName(),
            'species' => fake()->randomElement(Species::cases()),
            'breed' => fake()->word(),
            'sex' => fake()->randomElement(Sex::cases()),
            'birth_date' => fake()->dateTimeBetween('-15 years', 'now')->format('Y-m-d'),
            'color' => fake()->safeColorName(),
            'distinguishing_marks' => fake()->optional()->sentence(),
            'is_sterilized' => fake()->boolean(),
            'status' => PetStatus::Activo,
            'status_reason' => null,
            'status_date' => null,
        ];
    }
}
