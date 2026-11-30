<?php

namespace Tests\Feature;

use App\Enums\ConsultationStatus;
use App\Enums\Role;
use App\Models\Consultation;
use App\Models\Owner;
use App\Models\Pet;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CashRegisterTest extends TestCase
{
    use RefreshDatabase;

    public function test_services_require_positive_price_reject_duplicate_names_and_keep_price_snapshots(): void
    {
        $admin = $this->makeUser(Role::Administrador);
        $this->actingAs($admin)->post('/catalogos/servicios', $this->serviceData(['price' => 0]))
            ->assertSessionHasErrors('price');
        $this->post('/catalogos/servicios', $this->serviceData())->assertRedirect();
        $serviceId = $this->latestId('services');
        $this->post('/catalogos/servicios', $this->serviceData())->assertSessionHasErrors([
            'name' => 'Ya existe un servicio con ese nombre.',
        ]);

        $cashier = $this->makeUser(Role::Recepcionista);
        $consultation = $this->closedConsultation();
        $this->openCash($cashier);
        $this->actingAs($cashier);
        $this->post('/cobros', $this->chargeData($consultation->id, $serviceId, 100))->assertRedirect();
        $chargeId = $this->latestId('charges');
        $this->actingAs($admin);
        $this->put('/catalogos/servicios/'.$serviceId, $this->serviceData(['price' => '150.00']))->assertRedirect();

        $this->assertDatabaseHas('charge_items', ['charge_id' => $chargeId, 'unit_price' => '100.00']);
        $this->assertDatabaseHas('audit_logs', ['module' => 'caja', 'action' => 'charge_created']);
    }

    public function test_services_clinic_settings_and_logo_are_administrator_only(): void
    {
        Storage::fake('public');
        $admin = $this->makeUser(Role::Administrador);
        $this->actingAs($admin)->post('/catalogos/clinica', [
            'name' => 'Clínica Central', 'nit' => '12345', 'address' => 'Av. Central', 'phone' => '70123456',
            'logo' => UploadedFile::fake()->create('logo.png', 100, 'image/png'),
        ])->assertRedirect();
        $this->assertDatabaseHas('clinic_settings', ['id' => 1, 'name' => 'Clínica Central']);
        Storage::disk('public')->assertExists(DB::table('clinic_settings')->where('id', 1)->value('logo_path'));
        $this->assertDatabaseHas('audit_logs', ['module' => 'catalogo', 'action' => 'clinic_updated']);
        $this->get('/catalogos')->assertInertia(fn (Assert $page) => $page
            ->has('services')->where('clinicSettings.name', 'Clínica Central')->has('clinicSettings.logo_url'));

        $this->actingAs($this->makeUser(Role::Veterinario))->post('/catalogos/clinica', [
            'name' => 'Unauthorized', 'nit' => '1', 'address' => 'X', 'phone' => '1',
        ])->assertForbidden();
        $this->get('/catalogos')->assertForbidden();
        $this->actingAs($admin)->post('/catalogos/clinica', [
            'name' => 'Bad Logo', 'nit' => '1', 'address' => 'X', 'phone' => '1',
            'logo' => UploadedFile::fake()->create('logo.svg', 10, 'image/svg+xml'),
        ])->assertSessionHasErrors('logo');
    }

    public function test_cash_open_requires_zero_confirmation_and_prevents_second_open_session(): void
    {
        $this->travelTo('2026-05-10 12:00:00');
        $cashier = $this->makeUser(Role::Recepcionista);
        $this->actingAs($cashier)->post('/caja/abrir', ['currencies' => ['BOB'], 'counts' => ['BOB' => []]])
            ->assertSessionHasErrors(['confirm_zero' => 'Confirme la apertura sin efectivo inicial.']);
        $this->post('/caja/abrir', ['currencies' => ['BOB'], 'counts' => ['BOB' => []], 'confirm_zero' => true])->assertRedirect();
        $this->post('/caja/abrir', ['currencies' => ['BOB'], 'counts' => ['BOB' => ['50' => 1]]])
            ->assertSessionHasErrors(['counts' => 'Ya tiene una caja abierta desde 10/05/2026 12:00.']);
        $this->openCash($this->makeUser(Role::Recepcionista), '5.00');
        $this->assertDatabaseCount('cash_sessions', 2);
        $this->assertDatabaseHas('audit_logs', ['module' => 'caja', 'action' => 'cash_opened']);
    }

    public function test_database_prevents_a_second_open_cash_for_the_same_receptionist(): void
    {
        $cashier = $this->makeUser(Role::Recepcionista);
        DB::table('cash_sessions')->insert([
            'user_id' => $cashier->id, 'status' => 'abierta', 'opened_at' => now(), 'opening_amount' => '10.00',
            'cash_payments_total' => '0.00', 'expected_cash' => '10.00', 'created_at' => now(), 'updated_at' => now(),
        ]);

        $this->expectException(QueryException::class);
        DB::table('cash_sessions')->insert([
            'user_id' => $cashier->id, 'status' => 'abierta', 'opened_at' => now(), 'opening_amount' => '20.00',
            'cash_payments_total' => '0.00', 'expected_cash' => '20.00', 'created_at' => now(), 'updated_at' => now(),
        ]);
    }

    public function test_charges_require_open_cash_closed_consultation_and_allow_partial_then_paid_balance(): void
    {
        $cashier = $this->makeUser(Role::Recepcionista);
        $consultation = $this->closedConsultation();
        $serviceId = $this->createService($this->makeUser(Role::Administrador));
        $this->actingAs($cashier)->post('/cobros', $this->chargeData($consultation->id, $serviceId, 40))
            ->assertSessionHasErrors(['cash' => 'Debe abrir la caja antes de registrar cobros.']);
        $this->openCash($cashier);

        $this->post('/cobros', $this->chargeData($consultation->id, $serviceId, 40))->assertRedirect();
        $chargeId = $this->latestId('charges');
        $this->assertDatabaseHas('charges', ['id' => $chargeId, 'subtotal' => '100.00', 'total' => '100.00', 'paid_total' => '40.00', 'balance' => '60.00']);
        $this->assertDatabaseHas('consultations', ['id' => $consultation->id, 'payment_status' => 'pago_parcial']);
        $this->post('/cobros/'.$chargeId.'/pagos', ['method' => 'qr', 'amount' => '61.00'])
            ->assertSessionHasErrors(['payment.amount' => 'El monto pagado no puede superar el saldo.']);
        $this->post('/cobros/'.$chargeId.'/pagos', ['method' => 'qr', 'amount' => '60.00'])->assertRedirect();
        $this->assertDatabaseHas('charges', ['id' => $chargeId, 'paid_total' => '100.00', 'balance' => '0.00']);
        $this->assertDatabaseHas('consultations', ['id' => $consultation->id, 'payment_status' => 'pagada']);
        $this->post('/cobros', $this->chargeData($consultation->id, $serviceId, 100))
            ->assertSessionHasErrors('consultation_id');
    }

    public function test_charge_is_rejected_for_open_consultation_and_existing_charge_is_not_duplicated(): void
    {
        $cashier = $this->makeUser(Role::Recepcionista);
        $consultation = Consultation::factory()->for($this->makePet())->for($this->makeUser(Role::Veterinario), 'vet')->create([
            'status' => ConsultationStatus::Abierta,
        ]);
        $serviceId = $this->createService($this->makeUser(Role::Administrador));
        $this->openCash($cashier);

        $this->actingAs($cashier)->post('/cobros', $this->chargeData($consultation->id, $serviceId, 100))
            ->assertSessionHasErrors('consultation_id');
        $consultation->update(['status' => ConsultationStatus::Cerrada]);
        $this->post('/cobros', $this->chargeData($consultation->id, $serviceId, 100))->assertRedirect();
        $this->post('/cobros', $this->chargeData($consultation->id, $serviceId, 100))->assertSessionHasErrors('consultation_id');
        $this->assertDatabaseCount('charges', 1);
    }

    public function test_discount_requires_active_admin_credentials_and_is_audited(): void
    {
        $cashier = $this->makeUser(Role::Recepcionista);
        $admin = $this->makeUser(Role::Administrador);
        $admin->update(['username' => 'billing-admin', 'password' => Hash::make('admin-secret')]);
        $consultation = $this->closedConsultation();
        $serviceId = $this->createService($this->makeUser(Role::Administrador));
        $this->openCash($cashier);

        $payload = $this->chargeData($consultation->id, $serviceId, 90, [
            'discount_amount' => '10.00', 'discount_reason' => 'Promoción', 'admin_username' => 'billing-admin', 'admin_password' => 'wrong',
        ]);
        $this->actingAs($cashier)->post('/cobros', $payload)->assertSessionHasErrors([
            'admin_password' => 'Autorización de administrador inválida.',
        ]);
        $payload['admin_password'] = 'admin-secret';
        $this->post('/cobros', $payload)->assertRedirect();
        $this->assertDatabaseHas('charges', ['consultation_id' => $consultation->id, 'discount_amount' => '10.00', 'discount_reason' => 'Promoción', 'total' => '90.00']);
        $this->assertDatabaseHas('audit_logs', ['module' => 'caja', 'action' => 'discount_applied']);
    }

    public function test_cash_close_requires_justification_computes_expected_cash_and_cannot_reopen(): void
    {
        $cashier = $this->makeUser(Role::Recepcionista);
        $consultation = $this->closedConsultation();
        $serviceId = $this->createService($this->makeUser(Role::Administrador));
        $this->openCash($cashier, '20.00');
        $this->actingAs($cashier)->post('/cobros', $this->chargeData($consultation->id, $serviceId, 30, [
            'payment' => ['method' => 'efectivo', 'amount' => '30.00'],
        ]))->assertRedirect();
        $this->post('/caja/cerrar', ['counts' => ['BOB' => ['50' => 1, '10' => 1]]])
            ->assertSessionHasErrors(['justification' => 'Justifique la diferencia para cerrar la caja.']);
        $this->post('/caja/cerrar', ['counts' => ['BOB' => ['20' => 2, '5' => 1, '2' => 2]], 'justification' => 'Diferencia de un boliviano'])->assertRedirect();
        $sessionId = $this->latestId('cash_sessions');
        $this->assertDatabaseHas('cash_sessions', [
            'id' => $sessionId, 'status' => 'cerrada', 'opening_amount' => '20.00',
            'cash_payments_total' => '30.00', 'expected_cash' => '50.00', 'counted_cash' => '49.00', 'difference' => '-1.00',
        ]);
        $this->post('/caja/cerrar', ['counts' => ['BOB' => ['50' => 1]]])->assertSessionHasErrors('cash');
        $this->assertDatabaseHas('audit_logs', ['module' => 'caja', 'action' => 'cash_closed']);
    }

    public function test_cash_history_is_admin_only_and_filters_date_range(): void
    {
        $cashier = $this->makeUser(Role::Recepcionista);
        $this->openCash($cashier, '10.00');
        $this->actingAs($this->makeUser(Role::Administrador))->get('/caja/historial?from='.today()->toDateString().'&to='.today()->toDateString())
            ->assertOk()->assertInertia(fn (Assert $page) => $page->component('Caja/Historial')->has('sessions', 1)
            ->where('filters.from', today()->toDateString()));
        $this->actingAs($this->makeUser(Role::Veterinario))->get('/caja/historial')->assertForbidden();
        $this->actingAs($cashier)->get('/caja/historial')->assertForbidden();
    }

    public function test_receipt_closing_report_and_cashier_caja_props_follow_contract(): void
    {
        Http::preventStrayRequests();
        Http::fake();
        $cashier = $this->makeUser(Role::Recepcionista);
        $consultation = $this->closedConsultation();
        $serviceId = $this->createService($this->makeUser(Role::Administrador));
        $this->openCash($cashier);
        $this->actingAs($cashier)->get('/caja')->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('Caja/Index')->has('session.id')->has('pendingAttentions', 1)->has('services', 1)->has('paymentMethods'));
        Http::assertNothingSent();
        $this->post('/cobros', $this->chargeData($consultation->id, $serviceId, 100))->assertRedirect();
        $chargeId = $this->latestId('charges');
        $this->get('/cobros/'.$chargeId.'/comprobante')->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('Caja/Comprobante')->has('clinic.name')->where('charge.id', $chargeId)->has('charge.items.0.unit_price')->has('issued_at'));
        $this->post('/caja/cerrar', ['counts' => ['BOB' => ['100' => 1]]])->assertRedirect();
        $sessionId = $this->latestId('cash_sessions');
        $this->get('/caja/'.$sessionId)->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('Caja/Cierre')->has('clinic.name')->where('session.id', $sessionId)->has('session.totals_by_method', 4)->has('charges', 1));
    }

    public function test_non_receptionist_cannot_open_cash_or_charge(): void
    {
        $consultation = $this->closedConsultation();
        $serviceId = $this->createService($this->makeUser(Role::Administrador));

        foreach ([Role::Administrador, Role::Veterinario] as $role) {
            $this->actingAs($this->makeUser($role))->post('/caja/abrir', ['opening_amount' => '10.00'])->assertForbidden();
            $this->post('/cobros', $this->chargeData($consultation->id, $serviceId, 10))->assertForbidden();
        }
    }

    public function test_exchange_rate_averages_buy_and_sell_computes_previous_day_variation_and_throttles(): void
    {
        Http::preventStrayRequests();
        Http::fake([
            'p2p.binance.com/*' => Http::sequence()
                ->push(['data' => [['adv' => ['price' => '10.00']], ['adv' => ['price' => '12.00']]]])
                ->push(['data' => [['adv' => ['price' => '14.00']], ['adv' => ['price' => '16.00']]]]),
        ]);
        $this->travelTo('2026-05-10 12:00:00');
        DB::table('exchange_rates')->insert([
            'buy_average' => '8.00', 'sell_average' => '10.00', 'rate' => '9.00', 'fetched_at' => '2026-05-09 12:00:00',
            'created_at' => now(), 'updated_at' => now(),
        ]);

        $this->actingAs($this->makeUser(Role::Recepcionista))->get('/tipo-cambio')
            ->assertOk()->assertInertia(fn (Assert $page) => $page->component('TipoCambio')
            ->where('current.rate', '13.00')->where('current.buy_average', '11.00')
            ->where('current.sell_average', '15.00')->where('current.previous_rate', '9.00')
            ->where('current.variation', '4.00')->where('current.variation_percent', '44.44')->where('stale', false));
        Http::assertSentCount(2);
        $this->get('/tipo-cambio')->assertOk();
        Http::assertSentCount(2);
    }

    public function test_exchange_rate_stale_fallback_handles_http_error_timeout_and_empty_data(): void
    {
        Http::preventStrayRequests();
        Http::fake(['p2p.binance.com/*' => Http::response(['error' => 'unavailable'], 503)]);
        DB::table('exchange_rates')->insert([
            'buy_average' => '8.00', 'sell_average' => '10.00', 'rate' => '9.00', 'fetched_at' => now()->subHour(),
            'created_at' => now(), 'updated_at' => now(),
        ]);
        $this->actingAs($this->makeUser(Role::Administrador))->get('/tipo-cambio')
            ->assertInertia(fn (Assert $page) => $page->where('stale', true)
                ->where('current.rate', '9.00')->where('message', 'Cotización no actualizada'));

        Http::fake(['p2p.binance.com/*' => Http::response(['data' => []])]);
        $this->post('/tipo-cambio/actualizar')->assertRedirect();
        $this->assertDatabaseCount('exchange_rates', 1);

        Http::fake(['p2p.binance.com/*' => Http::failedConnection()]);
        $this->post('/tipo-cambio/actualizar')->assertRedirect();
        $this->assertDatabaseCount('exchange_rates', 1);
    }

    private function makeUser(Role $role): User
    {
        return User::factory()->create(['role' => $role]);
    }

    private function makePet(): Pet
    {
        return Pet::factory()->for(Owner::factory())->create();
    }

    private function closedConsultation(): Consultation
    {
        return Consultation::factory()->for($this->makePet())->for($this->makeUser(Role::Veterinario), 'vet')->create([
            'status' => ConsultationStatus::Cerrada, 'closed_at' => now(),
        ]);
    }

    private function createService(User $admin): int
    {
        $this->actingAs($admin)->post('/catalogos/servicios', $this->serviceData())->assertRedirect();

        return $this->latestId('services');
    }

    private function openCash(User $cashier, string $amount = '0.00'): void
    {
        $this->actingAs($cashier)->post('/caja/abrir', [
            'currencies' => ['BOB'],
            'counts' => ['BOB' => $this->bobCounts($amount)],
            'confirm_zero' => $amount === '0.00',
        ])->assertRedirect();
    }

    /**
     * Greedy split of a boliviano amount into denomination quantities.
     *
     * @return array<string, int>
     */
    private function bobCounts(string $amount): array
    {
        $remaining = (int) round((float) $amount * 100);
        $counts = [];
        foreach ([20000, 10000, 5000, 2000, 1000, 500, 200, 100, 50, 20, 10] as $cents) {
            $quantity = intdiv($remaining, $cents);
            if ($quantity > 0) {
                $counts[number_format($cents / 100, 2, '.', '')] = $quantity;
                $remaining -= $quantity * $cents;
            }
        }

        return $counts;
    }

    private function latestId(string $table): int
    {
        return (int) DB::table($table)->latest('id')->value('id');
    }

    private function serviceData(array $overrides = []): array
    {
        return ['name' => 'Consulta general', 'description' => 'Evaluación clínica', 'price' => '100.00', ...$overrides];
    }

    private function chargeData(int $consultationId, int $serviceId, int $amount, array $overrides = []): array
    {
        return [
            'consultation_id' => $consultationId,
            'items' => [['service_id' => $serviceId, 'quantity' => 1]],
            'payment' => ['method' => 'efectivo', 'amount' => number_format($amount, 2, '.', '')],
            ...$overrides,
        ];
    }
}
