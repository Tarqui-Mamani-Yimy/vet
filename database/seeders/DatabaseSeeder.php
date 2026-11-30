<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call(DemoUsersSeeder::class);
        $this->call(ClinicDemoSeeder::class);
        $this->call(MedicationCatalogSeeder::class);
        $this->call(VaccineCatalogSeeder::class);
        $this->call(ServiceCatalogSeeder::class);
        $this->call(DemoDataSeeder::class);

        User::factory()->create([
            'name' => 'Test User',
            'email' => 'test@example.com',
        ]);
    }
}
