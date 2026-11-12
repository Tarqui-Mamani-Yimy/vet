<?php

namespace Database\Factories;

use App\Models\Pet;
use App\Models\User;
use App\Models\Vaccine;
use App\Models\VaccineApplication;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<VaccineApplication> */
class VaccineApplicationFactory extends Factory
{
    public function definition(): array
    {
        return [
            'pet_id' => Pet::factory(),
            'vaccine_id' => Vaccine::factory(),
            'consultation_id' => null,
            'lot_number' => strtoupper(fake()->bothify('LOT-####')),
            'applied_at' => today()->toDateString(),
            'dose_number' => 1,
            'next_dose_date' => today()->addDays(28)->toDateString(),
            'scheme_complete' => false,
            'vet_id' => User::factory()->state(['role' => 'veterinario']),
            'notes' => null,
        ];
    }
}
