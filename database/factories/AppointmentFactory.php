<?php

namespace Database\Factories;

use App\Enums\AppointmentStatus;
use App\Models\Appointment;
use App\Models\Pet;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Appointment>
 */
class AppointmentFactory extends Factory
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
            'vet_id' => User::factory()->state(['role' => 'veterinario']),
            'scheduled_date' => now()->addDay()->toDateString(),
            'scheduled_time' => '09:00',
            'reason' => 'Consulta general',
            'status' => AppointmentStatus::Programada,
            'arrived_at' => null,
            'is_walk_in' => false,
            'cancellation_reason' => null,
        ];
    }
}
