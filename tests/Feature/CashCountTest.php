<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Exports\ReportSpreadsheetExport;
use App\Models\AuditLog;
use App\Models\CashSession;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Maatwebsite\Excel\Facades\Excel;
use Tests\TestCase;

class CashCountTest extends TestCase
{
    use RefreshDatabase;

    public function test_opening_with_bolivianos_and_dollars_stores_denomination_counts_and_totals(): void
    {
        $cashier = $this->makeUser(Role::Recepcionista);

        $this->actingAs($cashier)->post('/caja/abrir', [
            'currencies' => ['BOB', 'USD'],
            'counts' => ['BOB' => ['100' => 2, '20' => 3, '0.50' => 4, '10' => 0], 'USD' => ['20' => 5, '1' => 3]],
        ])->assertRedirect(route('cash.index'));

        $session = CashSession::query()->sole();
        $this->assertSame('262.00', $session->opening_amount);
        $this->assertSame('103.00', $session->opening_amount_usd);
        $this->assertSame('262.00', $session->expected_cash);
        $this->assertDatabaseCount('cash_counts', 5);
        $this->assertDatabaseHas('cash_counts', ['cash_session_id' => $session->id, 'stage' => 'apertura', 'currency' => 'BOB', 'denomination' => '0.50', 'quantity' => 4]);
        $this->assertDatabaseHas('cash_counts', ['cash_session_id' => $session->id, 'stage' => 'apertura', 'currency' => 'USD', 'denomination' => '20.00', 'quantity' => 5]);
        $this->assertDatabaseMissing('cash_counts', ['denomination' => '10.00']);
        $audit = AuditLog::query()->where('action', 'cash_opened')->sole();
        $this->assertSame('103.00', $audit->new_values['currencies'][1]['opening']);
    }

    public function test_opening_with_only_bolivianos_leaves_dollar_columns_empty(): void
    {
        $this->actingAs($this->makeUser(Role::Recepcionista))->post('/caja/abrir', [
            'currencies' => ['BOB'], 'counts' => ['BOB' => ['50' => 1], 'USD' => ['100' => 1]],
        ])->assertRedirect();

        $session = CashSession::query()->sole();
        $this->assertSame('50.00', $session->opening_amount);
        $this->assertNull($session->opening_amount_usd);
        $this->assertDatabaseMissing('cash_counts', ['currency' => 'USD']);
    }

    public function test_opening_validates_currencies_denominations_quantities_and_empty_dollars(): void
    {
        $this->actingAs($this->makeUser(Role::Recepcionista));

        $this->post('/caja/abrir', ['currencies' => ['USD'], 'counts' => ['USD' => ['20' => 1]]])->assertSessionHasErrors('currencies');
        $this->post('/caja/abrir', ['currencies' => ['BOB', 'EUR'], 'counts' => ['BOB' => ['20' => 1]]])->assertSessionHasErrors('currencies.1');
        $this->post('/caja/abrir', ['currencies' => ['BOB'], 'counts' => ['BOB' => ['3' => 1]]])
            ->assertSessionHasErrors(['counts.BOB' => 'Bs 3,00 no es una denominación válida.']);
        $this->post('/caja/abrir', ['currencies' => ['BOB'], 'counts' => ['BOB' => ['20' => -1]]])->assertSessionHasErrors('counts.BOB.20');
        $this->post('/caja/abrir', ['currencies' => ['BOB'], 'counts' => ['BOB' => ['20' => 1.5]]])->assertSessionHasErrors('counts.BOB.20');
        $this->post('/caja/abrir', ['currencies' => ['BOB', 'USD'], 'counts' => ['BOB' => ['20' => 1], 'USD' => ['20' => 0]]])
            ->assertSessionHasErrors(['counts.USD' => 'Agrega al menos un billete en dólares o quita esa moneda.']);
        $this->post('/caja/abrir', ['currencies' => ['BOB', 'USD'], 'counts' => ['BOB' => [], 'USD' => ['20' => 1]]])
            ->assertSessionHasErrors(['confirm_zero' => 'Confirme la apertura sin efectivo inicial.']);

        $this->assertDatabaseCount('cash_sessions', 0);
        $this->assertDatabaseCount('cash_counts', 0);
    }

    public function test_closing_with_dollars_compares_each_currency_and_requires_justification_for_a_dollar_difference(): void
    {
        $cashier = $this->makeUser(Role::Recepcionista);
        $this->actingAs($cashier)->post('/caja/abrir', ['currencies' => ['BOB', 'USD'], 'counts' => ['BOB' => ['50' => 1], 'USD' => ['100' => 1]]]);

        $this->post('/caja/cerrar', ['counts' => ['BOB' => ['50' => 1]]])->assertSessionHasErrors('counts.USD');
        $this->post('/caja/cerrar', ['counts' => ['BOB' => ['50' => 1], 'USD' => ['50' => 1, '20' => 2]]])
            ->assertSessionHasErrors(['justification' => 'Justifique la diferencia para cerrar la caja.']);
        $this->post('/caja/cerrar', ['counts' => ['BOB' => ['50' => 1], 'USD' => ['50' => 1, '20' => 2]], 'justification' => 'Faltan 10 dólares'])
            ->assertRedirect();

        $session = CashSession::query()->sole();
        $this->assertSame('cerrada', $session->status->value);
        $this->assertSame(['50.00', '0.00'], [$session->counted_cash, $session->difference]);
        $this->assertSame(['90.00', '-10.00'], [$session->counted_cash_usd, $session->difference_usd]);
        $this->assertDatabaseHas('cash_counts', ['cash_session_id' => $session->id, 'stage' => 'cierre', 'currency' => 'USD', 'denomination' => '20.00', 'quantity' => 2]);
        $audit = AuditLog::query()->where('action', 'cash_closed')->sole();
        $this->assertSame('-10.00', $audit->new_values['difference_usd']);
    }

    public function test_closing_a_session_without_dollars_ignores_dollar_counts(): void
    {
        $cashier = $this->makeUser(Role::Recepcionista);
        $this->actingAs($cashier)->post('/caja/abrir', ['currencies' => ['BOB'], 'counts' => ['BOB' => ['20' => 1]]]);

        $this->post('/caja/cerrar', ['counts' => ['BOB' => ['20' => 1], 'USD' => ['100' => 1]]])->assertRedirect();

        $session = CashSession::query()->sole();
        $this->assertNull($session->counted_cash_usd);
        $this->assertNull($session->difference_usd);
        $this->assertDatabaseMissing('cash_counts', ['currency' => 'USD']);
    }

    public function test_session_props_expose_per_currency_summary_and_denomination_tables(): void
    {
        $cashier = $this->makeUser(Role::Recepcionista);
        $this->actingAs($cashier)->post('/caja/abrir', ['currencies' => ['BOB', 'USD'], 'counts' => ['BOB' => ['10' => 2], 'USD' => ['5' => 1]]]);

        $this->get('/caja')->assertInertia(fn (Assert $page) => $page
            ->where('denominations.0.currency', 'BOB')
            ->where('denominations.0.values', ['200.00', '100.00', '50.00', '20.00', '10.00', '5.00', '2.00', '1.00', '0.50', '0.20', '0.10'])
            ->where('denominations.1.currency', 'USD')
            ->where('denominations.1.values', ['100.00', '50.00', '20.00', '10.00', '5.00', '2.00', '1.00'])
            ->where('session.currencies.0.currency', 'BOB')
            ->where('session.currencies.0.opening', '20.00')
            ->where('session.currencies.0.expected', '20.00')
            ->where('session.currencies.0.counted', null)
            ->where('session.currencies.0.opening_counts', [['denomination' => '10.00', 'quantity' => 2, 'subtotal' => '20.00']])
            ->where('session.currencies.1.currency', 'USD')
            ->where('session.currencies.1.symbol', 'US$')
            ->where('session.currencies.1.opening', '5.00')
            ->where('session.currencies.1.closing_counts', [])
        );

        $this->post('/caja/cerrar', ['counts' => ['BOB' => ['20' => 1], 'USD' => ['5' => 1]]])->assertRedirect();
        $sessionId = CashSession::query()->sole()->id;
        $this->get("/caja/{$sessionId}")->assertInertia(fn (Assert $page) => $page
            ->where('session.currencies.0.counted', '20.00')
            ->where('session.currencies.0.difference', '0.00')
            ->where('session.currencies.0.closing_counts', [['denomination' => '20.00', 'quantity' => 1, 'subtotal' => '20.00']])
            ->where('session.currencies.1.difference', '0.00')
        );
    }

    public function test_legacy_session_without_counts_reports_only_bolivianos_with_empty_tables(): void
    {
        $cashier = $this->makeUser(Role::Recepcionista);
        $session = CashSession::query()->create(['user_id' => $cashier->id, 'status' => 'cerrada', 'opened_at' => now()->subHours(8), 'closed_at' => now(),
            'opening_amount' => '50.00', 'cash_payments_total' => '0.00', 'expected_cash' => '50.00', 'counted_cash' => '50.00', 'difference' => '0.00']);

        $this->actingAs($cashier)->get("/caja/{$session->id}")->assertInertia(fn (Assert $page) => $page
            ->has('session.currencies', 1)
            ->where('session.currencies.0.opening', '50.00')
            ->where('session.currencies.0.opening_counts', [])
            ->where('session.opening_amount', '50.00')
        );
    }

    public function test_cash_history_export_adds_dollar_columns(): void
    {
        $cashier = $this->makeUser(Role::Recepcionista);
        CashSession::query()->create(['user_id' => $cashier->id, 'status' => 'cerrada', 'opened_at' => '2026-05-08 08:00:00', 'closed_at' => '2026-05-08 17:00:00',
            'opening_amount' => '50.00', 'cash_payments_total' => '0.00', 'expected_cash' => '50.00', 'counted_cash' => '50.00', 'difference' => '0.00',
            'opening_amount_usd' => '100.00', 'counted_cash_usd' => '90.00', 'difference_usd' => '-10.00', 'justification' => 'Faltante']);
        Excel::fake();

        $this->actingAs($this->makeUser(Role::Administrador))->get('/caja/historial/exportar?from=2026-05-08&to=2026-05-08&format=xlsx')->assertOk();

        Excel::assertDownloaded('reporte-caja-2026-05-08-2026-05-08.xlsx', function (ReportSpreadsheetExport $export): bool {
            $headings = $export->headings();
            $row = $export->array()[0];

            return in_array('Fondo USD', $headings, true) && in_array('Contado USD', $headings, true) && in_array('Diferencia USD', $headings, true)
                && $row[array_search('Diferencia USD', $headings, true)] === '-10.00'
                && $row[array_search('Monto inicial', $headings, true)] === '50.00';
        });
    }

    private function makeUser(Role $role): User
    {
        return User::factory()->create(['role' => $role]);
    }
}
