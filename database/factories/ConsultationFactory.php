<?php

namespace Database\Factories;

use App\Enums\ConsultationStatus;
use App\Enums\DiagnosisType;
use App\Models\Consultation;
use App\Models\Pet;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Consultation>
 */
class ConsultationFactory extends Factory
{
    public function definition(): array
    {
        return [
            'pet_id' => Pet::factory(),
            'appointment_id' => null,
            'vet_id' => User::factory()->state(['role' => 'veterinario']),
            'status' => ConsultationStatus::Abierta,
            'reason' => 'Control',
            'anamnesis' => 'Sin novedades previas',
            'weight' => 8.5,
            'temperature' => 38.5,
            'heart_rate' => 80,
            'respiratory_rate' => 24,
            'physical_exam' => 'Examen general normal',
            'diagnosis' => 'Control sano',
            'diagnosis_type' => DiagnosisType::Presuntivo,
            'closed_at' => null,
        ];
    }
}
