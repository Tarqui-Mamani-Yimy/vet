<?php

namespace Database\Factories;

use App\Enums\NoteType;
use App\Models\Consultation;
use App\Models\ConsultationNote;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ConsultationNote>
 */
class ConsultationNoteFactory extends Factory
{
    public function definition(): array
    {
        return [
            'consultation_id' => Consultation::factory(),
            'vet_id' => User::factory()->state(['role' => 'veterinario']),
            'type' => NoteType::Evolucion,
            'body' => fake()->sentence(),
        ];
    }
}
