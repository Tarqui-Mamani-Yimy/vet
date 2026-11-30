<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Models\Appointment;
use App\Models\CashCount;
use App\Models\CashSession;
use App\Models\Charge;
use App\Models\Consultation;
use App\Models\Owner;
use App\Models\Pet;
use App\Models\User;
use App\Models\VaccineApplication;
use Database\Seeders\DemoDataSeeder;
use Database\Seeders\DemoUsersSeeder;
use Database\Seeders\MedicationCatalogSeeder;
use Database\Seeders\ServiceCatalogSeeder;
use Database\Seeders\VaccineCatalogSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DemoDataSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_demo_data_fills_every_module_and_a_second_run_adds_nothing(): void
    {
        $this->seed([DemoUsersSeeder::class, MedicationCatalogSeeder::class, VaccineCatalogSeeder::class, ServiceCatalogSeeder::class, DemoDataSeeder::class]);

        $this->assertGreaterThanOrEqual(8, Owner::query()->count());
        $this->assertGreaterThanOrEqual(12, Pet::query()->count());
        $this->assertTrue(Pet::query()->where('status', 'fallecido')->exists());
        $closed = Consultation::query()->where('status', 'cerrada');
        $this->assertGreaterThanOrEqual(10, $closed->count());
        $this->assertGreaterThanOrEqual(5, $closed->get()->map(fn (Consultation $c): string => $c->closed_at->toDateString())->unique()->count());
        $this->assertTrue(Consultation::query()->where('status', 'cerrada')->where('payment_status', 'pendiente')->doesntHave('charge')->exists());
        $this->assertGreaterThanOrEqual(2, Appointment::query()->whereDate('scheduled_date', today())->where('status', 'en_espera')->count());
        $this->assertGreaterThanOrEqual(2, Appointment::query()->whereDate('scheduled_date', today())->where('status', 'programada')->count());
        $this->assertTrue(VaccineApplication::query()->whereDate('next_dose_date', '<', today())->exists());
        $this->assertTrue(VaccineApplication::query()->whereBetween('next_dose_date', [today()->toDateString(), today()->addDays(7)->toDateString()])->exists());
        $this->assertGreaterThanOrEqual(3, CashSession::query()->where('status', 'cerrada')->count());
        $this->assertFalse(CashSession::query()->where('status', 'abierta')->exists());
        $this->assertTrue(CashSession::query()->whereNotNull('opening_amount_usd')->exists());
        $this->assertTrue(CashCount::query()->where('stage', 'cierre')->exists());
        $this->assertGreaterThanOrEqual(5, Charge::query()->has('payments')->count());

        $counts = [Owner::query()->count(), Pet::query()->count(), Consultation::query()->count(), Appointment::query()->count(), Charge::query()->count(), CashSession::query()->count()];
        $this->seed(DemoDataSeeder::class);
        $this->assertSame($counts, [Owner::query()->count(), Pet::query()->count(), Consultation::query()->count(), Appointment::query()->count(), Charge::query()->count(), CashSession::query()->count()]);

        $admin = User::query()->where('role', Role::Administrador)->firstOrFail();
        $this->actingAs($admin)->get('/reportes?type=atenciones&from='.today()->subDays(30)->toDateString().'&to='.today()->toDateString())
            ->assertInertia(fn (Assert $page) => $page->where('message', null));
    }
}
