<?php

namespace Database\Factories;

use App\Models\Pet;
use App\Models\PetPhoto;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<PetPhoto>
 */
class PetPhotoFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'pet_id' => Pet::factory(),
            'path' => 'pet-photos/'.Str::uuid().'.webp',
            'width' => 800,
            'height' => 600,
            'size' => fake()->numberBetween(20_000, 200_000),
            'is_primary' => false,
        ];
    }

    public function primary(): static
    {
        return $this->state(fn (): array => ['is_primary' => true]);
    }
}
