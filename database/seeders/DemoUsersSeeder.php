<?php

namespace Database\Seeders;

use App\Enums\Role;
use App\Models\User;
use Illuminate\Database\Seeder;

class DemoUsersSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        foreach ([
            ['name' => 'Administrador', 'username' => 'admin', 'email' => 'admin@example.test', 'role' => Role::Administrador],
            ['name' => 'Médico Veterinario', 'username' => 'veterinario', 'email' => 'veterinario@example.test', 'role' => Role::Veterinario],
            ['name' => 'Recepcionista', 'username' => 'recepcionista', 'email' => 'recepcionista@example.test', 'role' => Role::Recepcionista],
        ] as $attributes) {
            User::query()->updateOrCreate(
                ['username' => $attributes['username']],
                [
                    ...$attributes,
                    'password' => 'password123',
                    'is_active' => true,
                    'must_change_password' => false,
                ],
            );
        }
    }
}
