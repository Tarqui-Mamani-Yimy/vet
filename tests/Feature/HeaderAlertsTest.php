<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Models\Appointment;
use App\Models\CashSession;
use App\Models\Consultation;
use App\Models\Owner;
use App\Models\Pet;
use App\Models\User;
use App\Models\Vaccine;
use App\Models\VaccineApplication;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class HeaderAlertsTest extends TestCase
{
    use RefreshDatabase;

    public function test_header_shares_the_clinic_name_and_todays_date(): void
    {
        $this->travelTo('2026-06-10 09:00:00');
        config(['clinic.name' => 'Clínica Huellitas']);

        $this->actingAs(User::factory()->create(['role' => Role::Recepcionista]))->get('/dashboard')->assertInertia(fn (Assert $page) => $page
            ->where('header.clinic_name', 'Clínica Huellitas')
            ->where('header.today', '2026-06-10')
            ->where('header.alerts', []));
    }

    public function test_receptionist_alerts_count_waiting_patients_pending_charges_and_overdue_vaccines(): void
    {
        $this->travelTo('2026-06-10 09:00:00');
        $pet = Pet::factory()->for(Owner::factory())->create();
        Appointment::factory()->for($pet)->create(['scheduled_date' => '2026-06-10', 'status' => 'en_espera', 'arrived_at' => now()]);
        Appointment::factory()->for($pet)->create(['scheduled_date' => '2026-06-09', 'scheduled_time' => '10:00', 'status' => 'en_espera', 'arrived_at' => now()->subDay()]);
        Consultation::factory()->for($pet)->create(['status' => 'cerrada', 'closed_at' => now(), 'payment_status' => 'pendiente']);
        Consultation::factory()->for($pet)->create(['status' => 'cerrada', 'closed_at' => now(), 'payment_status' => 'pagada']);
        VaccineApplication::factory()->create(['pet_id' => $pet->id, 'vaccine_id' => Vaccine::factory()->create()->id, 'applied_at' => '2025-06-01', 'next_dose_date' => '2026-06-01']);

        $this->actingAs(User::factory()->create(['role' => Role::Recepcionista]))->get('/dashboard')->assertInertia(fn (Assert $page) => $page
            ->where('header.alerts', [
                ['key' => 'waiting', 'label' => 'Pacientes en sala de espera', 'count' => 1, 'href' => '/cola'],
                ['key' => 'pending_charges', 'label' => 'Consultas pendientes de cobro', 'count' => 1, 'href' => '/caja'],
                ['key' => 'overdue_vaccines', 'label' => 'Refuerzos de vacuna vencidos', 'count' => 1, 'href' => '/vacunas/pendientes'],
            ]));
    }

    public function test_veterinarian_sees_only_their_own_waiting_patients(): void
    {
        $this->travelTo('2026-06-10 09:00:00');
        $vet = User::factory()->create(['role' => Role::Veterinario]);
        $pet = Pet::factory()->for(Owner::factory())->create();
        Appointment::factory()->for($pet)->for($vet, 'vet')->create(['scheduled_date' => '2026-06-10', 'status' => 'en_espera', 'arrived_at' => now()]);
        Appointment::factory()->for($pet)->create(['scheduled_date' => '2026-06-10', 'scheduled_time' => '11:00', 'status' => 'en_espera', 'arrived_at' => now()]);

        $this->actingAs($vet)->get('/dashboard')->assertInertia(fn (Assert $page) => $page
            ->where('header.alerts', [['key' => 'waiting', 'label' => 'Tus pacientes en sala de espera', 'count' => 1, 'href' => '/cola']]));
    }

    public function test_administrator_sees_cash_closings_with_differences_in_the_last_thirty_days(): void
    {
        $this->travelTo('2026-06-10 09:00:00');
        $cashier = User::factory()->create(['role' => Role::Recepcionista]);
        $closed = fn (string $date, string $difference, ?string $usd = null) => CashSession::query()->create(['user_id' => $cashier->id, 'status' => 'cerrada',
            'opened_at' => "{$date} 08:00:00", 'closed_at' => "{$date} 18:00:00", 'opening_amount' => '0.00', 'cash_payments_total' => '0.00',
            'expected_cash' => '0.00', 'counted_cash' => $difference, 'difference' => $difference, 'difference_usd' => $usd]);
        $closed('2026-06-05', '-10.00');
        $closed('2026-06-06', '0.00', '-5.00');
        $closed('2026-06-07', '0.00');
        $closed('2026-04-01', '-20.00');

        $this->actingAs(User::factory()->create(['role' => Role::Administrador]))->get('/dashboard')->assertInertia(fn (Assert $page) => $page
            ->where('header.alerts', [['key' => 'cash_differences', 'label' => 'Cierres de caja con diferencia (30 días)', 'count' => 2, 'href' => '/caja/historial']]));
    }
}
