<?php

namespace Database\Factories;

use App\Enums\AdministrationRoute;
use App\Models\Consultation;
use App\Models\Treatment;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Treatment> */
class TreatmentFactory extends Factory
{
    public function definition(): array
    {
        return [
            'consultation_id' => Consultation::factory(),
            'medication_id' => null,
            'medication_name' => fake()->word(),
            'dose_mg' => 20,
            'dose_volume' => null,
            'volume_unit' => null,
            'route' => AdministrationRoute::Oral,
            'frequency' => 'Cada 12 horas',
            'duration_days' => 3,
            'instructions' => null,
            'is_manual' => true,
            'allergy_confirmed' => false,
            'vet_id' => User::factory()->state(['role' => 'veterinario']),
        ];
    }
}
