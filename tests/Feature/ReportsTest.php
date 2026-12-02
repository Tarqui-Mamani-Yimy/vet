<?php

namespace Tests\Feature;

use App\Enums\AppointmentStatus;
use App\Enums\ConsultationStatus;
use App\Enums\ProductType;
use App\Enums\Role;
use App\Enums\Species;
use App\Exports\ReportSpreadsheetExport;
use App\Models\Appointment;
use App\Models\CashSession;
use App\Models\Charge;
use App\Models\Consultation;
use App\Models\Owner;
use App\Models\Pet;
use App\Models\Service;
use App\Models\User;
use App\Models\Vaccine;
use App\Models\VaccineApplication;
use App\Services\Reports\AttentionsReport;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Maatwebsite\Excel\Excel as ExcelWriter;
use Maatwebsite\Excel\Facades\Excel;
use PhpOffice\PhpSpreadsheet\IOFactory;
use Tests\TestCase;

class ReportsTest extends TestCase
{
    use RefreshDatabase;

    public function test_attentions_report_filters_inclusive_dates_vet_species_service_and_totals(): void
    {
        $admin = $this->makeUser(Role::Administrador);
        $vet = $this->makeUser(Role::Veterinario);
        $service = Service::factory()->create(['name' => 'Consulta general']);
        $consultation = $this->closedAttention($vet, $service, '2026-05-01', Species::Canino);
        $this->closedAttention($this->makeUser(Role::Veterinario), $service, '2026-05-02', Species::Felino);

        $this->travelTo('2026-05-10 12:00:00');
        $this->actingAs($admin)->get('/reportes?type=atenciones&from=2026-05-01&to=2026-05-01&vet_id='.$vet->id.'&species=canino&service_id='.$service->id)
            ->assertOk()->assertInertia(fn (Assert $page) => $page->component('Reportes')->where('type', 'atenciones')
            ->where('report.rows.0.consultation_id', $consultation->id)->where('report.totals.0.value', 1));
    }

    public function test_services_report_groups_quantity_and_revenue_with_filters(): void
    {
        $admin = $this->makeUser(Role::Administrador);
        $vet = $this->makeUser(Role::Veterinario);
        $service = Service::factory()->create(['name' => 'Radiografía']);
        $this->closedAttention($vet, $service, '2026-05-03', Species::Canino, 2);

        $this->actingAs($admin)->get('/reportes?type=servicios&from=2026-05-03&to=2026-05-03&vet_id='.$vet->id.'&service_id='.$service->id)
            ->assertOk()->assertInertia(fn (Assert $page) => $page->where('report.rows.0.service_name', 'Radiografía')
            ->where('report.rows.0.quantity', 2)->where('report.rows.0.revenue', '200.00')
            ->where('report.totals.0.value', 2)->where('report.totals.1.value', '200.00'));
    }

    public function test_vaccination_report_groups_vaccine_and_species_and_filters_product_type(): void
    {
        $admin = $this->makeUser(Role::Administrador);
        $vet = $this->makeUser(Role::Veterinario);
        $pet = Pet::factory()->for(
            Owner::factory()
        )->create(['species' => Species::Canino]);
        $vaccine = Vaccine::factory()->create(['name' => 'Rabia', 'product_type' => ProductType::Vacuna]);
        VaccineApplication::factory()->create(['pet_id' => $pet->id, 'vaccine_id' => $vaccine->id, 'vet_id' => $vet->id, 'applied_at' => '2026-05-04', 'dose_number' => 2]);

        $this->actingAs($admin)->get('/reportes?type=vacunacion&from=2026-05-04&to=2026-05-04&species=canino&product_type=vacuna')
            ->assertOk()->assertInertia(fn (Assert $page) => $page->where('report.rows.0.vaccine_name', 'Rabia')
            ->where('report.rows.0.species', 'Canino')->where('report.rows.0.doses', 1)->where('report.totals.0.value', 1));
    }

    public function test_empty_reports_show_contract_message_and_reject_ranges_over_366_days(): void
    {
        $this->actingAs($this->makeUser(Role::Administrador))->get('/reportes?type=atenciones&from=2026-01-01&to=2026-01-02')
            ->assertInertia(fn (Assert $page) => $page->where('message', 'No existen registros en el rango seleccionado'));
        $this->get('/reportes?type=servicios&from=2025-01-01&to=2026-01-03')
            ->assertSessionHasErrors(['to' => 'El rango de fechas no es válido (máximo 366 días).']);
    }

    public function test_reports_page_without_type_defaults_to_attentions_instead_of_redirecting(): void
    {
        $this->actingAs($this->makeUser(Role::Administrador))->get('/reportes')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Reportes')->where('type', 'atenciones')
                ->where('filters.from', now()->startOfMonth()->toDateString())
                ->where('filters.to', now()->endOfMonth()->startOfDay()->toDateString()));
    }

    public function test_report_export_still_requires_type(): void
    {
        $this->actingAs($this->makeUser(Role::Administrador))->get('/reportes/exportar?format=pdf')
            ->assertSessionHasErrors('type');
    }

    public function test_reports_and_exports_are_administrator_only(): void
    {
        foreach ([Role::Veterinario, Role::Recepcionista] as $role) {
            $this->actingAs($this->makeUser($role))->get('/reportes')->assertForbidden();
            $this->get('/reportes/exportar?type=atenciones&format=pdf')->assertForbidden();
            $this->get('/caja/historial/exportar?format=xlsx')->assertForbidden();
        }
    }

    public function test_report_pdf_and_xlsx_exports_have_contract_filenames(): void
    {
        $this->actingAs($this->makeUser(Role::Administrador));
        $query = '?type=atenciones&format=pdf&from=2026-05-01&to=2026-05-31';
        $this->get('/reportes/exportar'.$query)->assertOk()->assertHeader('content-type', 'application/pdf')
            ->assertDownload('reporte-atenciones-2026-05-01-2026-05-31.pdf');

        Excel::fake();
        $this->get('/reportes/exportar?type=servicios&format=xlsx&from=2026-05-01&to=2026-05-31')->assertOk();
        Excel::assertDownloaded('reporte-servicios-2026-05-01-2026-05-31.xlsx');
        $this->get('/reportes/exportar?type=atenciones&format=xlsx&from=2026-05-01&to=2026-05-31')->assertOk();
        Excel::assertDownloaded('reporte-atenciones-2026-05-01-2026-05-31.xlsx', fn ($export): bool => $export->array()[0][0] === 'No existen registros en el rango seleccionado');
    }

    public function test_report_xlsx_generates_a_real_workbook_with_header_and_data_cells(): void
    {
        $service = Service::factory()->create(['name' => 'Consulta general']);
        $this->closedAttention($this->makeUser(Role::Veterinario), $service, '2026-05-05');
        $report = app(AttentionsReport::class)->make(['from' => '2026-05-01', 'to' => '2026-05-31']);
        $export = new ReportSpreadsheetExport($report['columns'], $report['rows'], $report['totals']);
        $path = tempnam(sys_get_temp_dir(), 'reports-');
        file_put_contents($path, Excel::raw($export, ExcelWriter::XLSX));
        $sheet = IOFactory::load($path)->getActiveSheet();

        $this->assertSame('Fecha', $sheet->getCell('A1')->getValue());
        $this->assertSame('Consulta general', $sheet->getCell('H2')->getValue());
        $this->assertSame('Totales', $sheet->getCell('A3')->getValue());
        @unlink($path);
    }

    public function test_cash_history_export_uses_filtered_shared_report_data(): void
    {
        $admin = $this->makeUser(Role::Administrador);
        CashSession::query()->create(['user_id' => $this->makeUser(Role::Recepcionista)->id, 'status' => 'cerrada', 'opened_at' => '2026-05-08 08:00:00',
            'closed_at' => '2026-05-08 17:00:00', 'opening_amount' => '50.00', 'cash_payments_total' => '100.00', 'expected_cash' => '150.00', 'counted_cash' => '145.00', 'difference' => '-5.00', 'justification' => 'Faltante']);
        Excel::fake();
        $this->actingAs($admin)->get('/caja/historial/exportar?from=2026-05-08&to=2026-05-08&format=xlsx')->assertOk();
        Excel::assertDownloaded('reporte-caja-2026-05-08-2026-05-08.xlsx');
    }

    public function test_dashboard_props_are_role_aware_and_pending_vaccine_count_matches_alert_rules(): void
    {
        $this->travelTo('2026-05-10 12:00:00');
        $pet = Pet::factory()->for(Owner::factory())->create(['species' => Species::Canino]);
        $vaccine = Vaccine::factory()->create(['name' => 'Rabia']);
        $vet = $this->makeUser(Role::Veterinario);
        $secondVaccine = Vaccine::factory()->create(['name' => 'Triple']);
        VaccineApplication::factory()->create(['pet_id' => $pet->id, 'vaccine_id' => $vaccine->id, 'vet_id' => $vet->id, 'next_dose_date' => '2026-05-09']);
        VaccineApplication::factory()->create(['pet_id' => $pet->id, 'vaccine_id' => $secondVaccine->id, 'vet_id' => $vet->id, 'next_dose_date' => '2026-05-10']);
        Appointment::factory()->for($vet, 'vet')->create(['scheduled_date' => today(), 'status' => AppointmentStatus::Programada]);
        Appointment::factory()->create(['scheduled_date' => today(), 'scheduled_time' => '10:00', 'status' => AppointmentStatus::Programada]);
        Consultation::factory()->for($vet, 'vet')->create(['created_at' => now(), 'updated_at' => now()]);
        Consultation::factory()->create(['created_at' => now(), 'updated_at' => now()]);
        CashSession::query()->create(['user_id' => $this->makeUser(Role::Recepcionista)->id, 'status' => 'abierta', 'opened_at' => now(), 'opening_amount' => '0.00']);

        $this->actingAs($vet)->get('/dashboard')->assertInertia(fn (Assert $page) => $page
            ->component('Dashboard')->where('scope', 'own')->where('appointments.total', 1)->where('appointments.by_status.0.count', 1)
            ->where('attentions.total', 1)->where('attentions.closed', 0)
            ->where('pendingVaccines.overdue', 1)->where('pendingVaccines.due_today', 1)->has('pendingVaccines.items', 2)->missing('cash'));
        $this->actingAs($this->makeUser(Role::Administrador))->get('/dashboard')->assertInertia(fn (Assert $page) => $page
            ->where('scope', 'clinic')->where('appointments.total', 2)->where('attentions.total', 2)
            ->has('cash.charged_total')->where('cash.open_sessions', 1));
    }

    public function test_dashboard_pending_vaccine_items_are_capped_at_ten_and_sorted_by_urgency(): void
    {
        $this->travelTo('2026-05-10 12:00:00');
        $vet = $this->makeUser(Role::Veterinario);
        $vaccine = Vaccine::factory()->create(['name' => 'Triple']);
        foreach (range(1, 11) as $index) {
            $pet = Pet::factory()->for(Owner::factory())->create(['species' => Species::Canino]);
            VaccineApplication::factory()->create(['pet_id' => $pet->id, 'vaccine_id' => $vaccine->id, 'vet_id' => $vet->id, 'next_dose_date' => '2026-05-10']);
        }
        $overduePet = Pet::factory()->for(Owner::factory())->create(['species' => Species::Canino, 'name' => 'Vencido']);
        VaccineApplication::factory()->create(['pet_id' => $overduePet->id, 'vaccine_id' => $vaccine->id, 'vet_id' => $vet->id, 'next_dose_date' => '2026-05-01']);

        $this->actingAs($vet)->get('/dashboard')->assertInertia(fn (Assert $page) => $page
            ->where('pendingVaccines.overdue', 1)->where('pendingVaccines.due_today', 11)
            ->has('pendingVaccines.items', 10)
            ->where('pendingVaccines.items.0.pet.id', $overduePet->id)
            ->where('pendingVaccines.items.0.next_dose_date', '2026-05-01'));
    }

    public function test_root_redirects_to_dashboard(): void
    {
        $this->actingAs($this->makeUser(Role::Administrador))->get('/')->assertRedirect('/dashboard');
    }

    private function makeUser(Role $role): User
    {
        return User::factory()->create(['role' => $role]);
    }

    private function closedAttention(User $vet, Service $service, string $date, Species $species = Species::Canino, int $quantity = 1): Consultation
    {
        $pet = Pet::factory()->for(Owner::factory())->create(['species' => $species]);
        $consultation = Consultation::factory()->for($pet)->for($vet, 'vet')->create(['status' => ConsultationStatus::Cerrada, 'closed_at' => $date.' 10:00:00', 'created_at' => $date.' 09:00:00']);
        $charge = Charge::query()->create(['consultation_id' => $consultation->id, 'subtotal' => '100.00', 'discount_amount' => '0.00', 'total' => '100.00', 'paid_total' => '75.00', 'balance' => '25.00', 'created_by' => $vet->id, 'created_at' => $date.' 10:00:00']);
        $charge->forceFill(['created_at' => $date.' 10:00:00'])->save();
        $charge->items()->create(['service_id' => $service->id, 'service_name' => $service->name, 'unit_price' => '100.00', 'quantity' => $quantity, 'line_total' => number_format($quantity * 100, 2, '.', '')]);

        return $consultation;
    }
}
