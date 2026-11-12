<?php

namespace Database\Seeders;

use App\Enums\AppointmentStatus;
use App\Enums\PetStatus;
use App\Enums\Role;
use App\Enums\Sex;
use App\Enums\Species;
use App\Models\Appointment;
use App\Models\MedicalRecord;
use App\Models\Owner;
use App\Models\Pet;
use App\Models\User;
use Illuminate\Database\Seeder;

class ClinicDemoSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $vet = User::query()->firstOrCreate(
            ['username' => 'veterinario'],
            [
                'name' => 'Médico Veterinario',
                'email' => 'veterinario@example.test',
                'password' => 'password123',
                'role' => Role::Veterinario,
                'is_active' => true,
                'must_change_password' => false,
            ],
        );

        foreach ([
            ['ci' => '7000001', 'first_name' => 'Lucía', 'last_name' => 'Rivera', 'phone' => '70111111'],
            ['ci' => '7000002', 'first_name' => 'Carlos', 'last_name' => 'Méndez', 'phone' => '70222222'],
        ] as $index => $data) {
            $owner = Owner::query()->updateOrCreate(
                ['ci' => $data['ci']],
                [...$data, 'address' => 'Calle Demo '.($index + 1), 'email' => 'cliente'.($index + 1).'@example.test'],
            );
            $pet = Pet::query()->firstOrCreate(
                ['owner_id' => $owner->id, 'name' => $index === 0 ? 'Luna' : 'Toby'],
                [
                    'species' => Species::Canino,
                    'breed' => 'Mestizo',
                    'sex' => $index === 0 ? Sex::Hembra : Sex::Macho,
                    'birth_date' => now()->subYears(2)->toDateString(),
                    'color' => 'Marrón',
                    'distinguishing_marks' => null,
                    'is_sterilized' => $index === 0,
                    'status' => PetStatus::Activo,
                ],
            );
            MedicalRecord::query()->firstOrCreate(['pet_id' => $pet->id], ['notes' => null]);

            $time = $index === 0 ? '09:00' : '10:00';
            Appointment::query()->firstOrCreate(
                ['vet_id' => $vet->id, 'scheduled_date' => today(), 'scheduled_time' => $time],
                [
                    'pet_id' => $pet->id,
                    'reason' => 'Control general',
                    'status' => AppointmentStatus::Programada,
                    'is_walk_in' => false,
                ],
            );
        }
    }
}
