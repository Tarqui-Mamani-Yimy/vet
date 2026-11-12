<?php

namespace Database\Factories;

use App\Enums\BackgroundType;
use App\Models\BackgroundEntry;
use App\Models\Pet;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<BackgroundEntry>
 */
class BackgroundEntryFactory extends Factory
{
    public function definition(): array
    {
        return [
            'pet_id' => Pet::factory(),
            'vet_id' => User::factory()->state(['role' => 'veterinario']),
            'type' => BackgroundType::Antecedente,
            'description' => fake()->sentence(),
        ];
    }
}
