<?php

namespace App\Http\Controllers;

use App\Enums\ProductType;
use App\Enums\Role;
use App\Enums\Species;
use App\Exports\ReportSpreadsheetExport;
use App\Models\ClinicSetting;
use App\Models\Service;
use App\Models\User;
use App\Services\Reports\AttentionsReport;
use App\Services\Reports\CashHistoryReport;
use App\Services\Reports\ServicesReport;
use App\Services\Reports\VaccinationsReport;
use App\Support\ClinicSettings;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Symfony\Component\HttpFoundation\Response as HttpResponse;

class ReportsController extends Controller
{
    public function index(Request $request, AttentionsReport $attentions, ServicesReport $services, VaccinationsReport $vaccinations): Response
    {
        $filters = $this->filters($request, false);
        $report = $this->report($filters['type'], $filters, $attentions, $services, $vaccinations);

        return Inertia::render('Reportes', [
            'type' => $filters['type'], 'filters' => $filters,
            'vets' => User::query()->where('role', Role::Veterinario)->orderBy('name')->get(['id', 'name']),
            'species' => array_map(fn (Species $species): array => ['value' => $species->value, 'label' => $species->label()], Species::cases()),
            'services' => Service::query()->orderBy('name')->get(['id', 'name']),
            'productTypes' => array_map(fn (ProductType $type): array => ['value' => $type->value, 'label' => $type->label()], ProductType::cases()),
            'report' => $report, 'message' => $report['rows'] === [] ? 'No existen registros en el rango seleccionado' : null,
        ]);
    }

    public function export(Request $request, AttentionsReport $attentions, ServicesReport $services, VaccinationsReport $vaccinations): HttpResponse|BinaryFileResponse
    {
        $filters = $this->filters($request, true);
        $report = $this->report($filters['type'], $filters, $attentions, $services, $vaccinations);
        $filename = 'reporte-'.$filters['type'].'-'.$filters['from'].'-'.$filters['to'].'.'.$filters['format'];
        if ($filters['format'] === 'xlsx') {
            return Excel::download(new ReportSpreadsheetExport($report['columns'], $report['rows'], $report['totals'], $report['rows'] === [] ? 'No existen registros en el rango seleccionado' : null), $filename);
        }
        $clinic = $this->pdfClinic();

        return Pdf::loadView('reports.pdf', ['clinic' => $clinic, 'title' => $this->title($filters['type']), 'filters' => $filters, 'filterSummary' => $this->filterSummary($filters), 'report' => $report,
            'message' => $report['rows'] === [] ? 'No existen registros en el rango seleccionado' : null])->setPaper('a4', 'landscape')->download($filename);
    }

    public function cashExport(Request $request, CashHistoryReport $cashHistory): HttpResponse|BinaryFileResponse
    {
        $filters = $request->validate(['from' => ['nullable', 'date'], 'to' => ['nullable', 'date', 'after_or_equal:from'], 'format' => ['required', Rule::in(['pdf', 'xlsx'])]]);
        $sessions = $cashHistory->make($filters)['sessions'];
        $columns = [['key' => 'opened_at', 'label' => 'Apertura'], ['key' => 'closed_at', 'label' => 'Cierre'], ['key' => 'receptionist', 'label' => 'Recepcionista'],
            ['key' => 'opening_amount', 'label' => 'Monto inicial'], ['key' => 'cash_payments_total', 'label' => 'Pagos en efectivo'], ['key' => 'expected_cash', 'label' => 'Efectivo esperado'],
            ['key' => 'counted_cash', 'label' => 'Efectivo contado'], ['key' => 'difference', 'label' => 'Diferencia'],
            ['key' => 'opening_amount_usd', 'label' => 'Fondo USD'], ['key' => 'counted_cash_usd', 'label' => 'Contado USD'], ['key' => 'difference_usd', 'label' => 'Diferencia USD'],
            ['key' => 'justification', 'label' => 'Justificación']];
        $rows = array_map(fn (array $session): array => [...$this->dollarColumns($session), 'opened_at' => $session['opened_at'], 'closed_at' => $session['closed_at'], 'receptionist' => $session['receptionist']['name'],
            'opening_amount' => $session['opening_amount'], 'cash_payments_total' => $session['cash_payments_total'], 'expected_cash' => $session['expected_cash'],
            'counted_cash' => $session['counted_cash'], 'difference' => $session['difference'], 'justification' => $session['justification']], $sessions);
        $totals = [['label' => 'Cierres', 'value' => count($rows)], ['label' => 'Diferencia total', 'value' => number_format(array_sum(array_map(fn ($row) => (float) $row['difference'], $rows)), 2, '.', '')]];
        $filename = 'reporte-caja-'.($filters['from'] ?? 'todos').'-'.($filters['to'] ?? 'todos').'.'.$filters['format'];
        if ($filters['format'] === 'xlsx') {
            return Excel::download(new ReportSpreadsheetExport($columns, $rows, $totals, $rows === [] ? 'No existen registros en el rango seleccionado' : null), $filename);
        }

        return Pdf::loadView('reports.pdf', ['clinic' => $this->pdfClinic(), 'title' => 'Historial de cierres de caja', 'filters' => ['from' => $filters['from'] ?? 'Todos', 'to' => $filters['to'] ?? 'Todos'], 'filterSummary' => [],
            'report' => ['columns' => $columns, 'rows' => $rows, 'totals' => $totals, 'groups' => []], 'message' => $rows === [] ? 'No existen registros en el rango seleccionado' : null])
            ->setPaper('a4', 'landscape')->download($filename);
    }

    /**
     * @param  array<string, mixed>  $session
     * @return array{opening_amount_usd: string|null, counted_cash_usd: string|null, difference_usd: string|null}
     */
    private function dollarColumns(array $session): array
    {
        $dollars = collect($session['currencies'])->firstWhere('currency', 'USD');

        return [
            'opening_amount_usd' => $dollars['opening'] ?? null,
            'counted_cash_usd' => $dollars['counted'] ?? null,
            'difference_usd' => $dollars['difference'] ?? null,
        ];
    }

    private function pdfClinic(): array
    {
        $clinic = ClinicSettings::make();
        $path = ClinicSetting::query()->find(1)?->logo_path;
        if ($path && Storage::disk('public')->exists($path)) {
            $absolutePath = Storage::disk('public')->path($path);
            $mimeType = mime_content_type($absolutePath) ?: 'image/png';
            $clinic['logo_url'] = 'data:'.$mimeType.';base64,'.base64_encode(file_get_contents($absolutePath));
        }

        return $clinic;
    }

    private function filters(Request $request, bool $export): array
    {
        $rules = ['type' => [$export ? 'required' : 'nullable', Rule::in(['atenciones', 'servicios', 'vacunacion'])], 'from' => ['nullable', 'date'], 'to' => ['nullable', 'date'],
            'vet_id' => ['nullable', 'integer', 'exists:users,id'], 'species' => ['nullable', Rule::enum(Species::class)],
            'service_id' => ['nullable', 'integer', 'exists:services,id'], 'product_type' => ['nullable', Rule::enum(ProductType::class)]];
        if ($export) {
            $rules['format'] = ['required', Rule::in(['pdf', 'xlsx'])];
        }
        $filters = $request->validate($rules);
        $from = Carbon::parse($filters['from'] ?? now()->startOfMonth()->toDateString())->startOfDay();
        $to = Carbon::parse($filters['to'] ?? now()->endOfMonth()->toDateString())->startOfDay();
        if ($to->lt($from) || $from->diffInDays($to) > 365) {
            throw ValidationException::withMessages(['to' => 'El rango de fechas no es válido (máximo 366 días).']);
        }

        return [...$filters, 'type' => $filters['type'] ?? 'atenciones', 'from' => $from->toDateString(), 'to' => $to->toDateString()];
    }

    private function report(string $type, array $filters, AttentionsReport $attentions, ServicesReport $services, VaccinationsReport $vaccinations): array
    {
        return match ($type) {
            'atenciones' => $attentions->make($filters),
            'servicios' => $services->make($filters),
            'vacunacion' => $vaccinations->make($filters),
        };
    }

    private function title(string $type): string
    {
        return match ($type) {
            'atenciones' => 'Reporte de atenciones', 'servicios' => 'Reporte de servicios', 'vacunacion' => 'Reporte de vacunación',
        };
    }

    private function filterSummary(array $filters): array
    {
        $summary = ['Veterinario' => $filters['vet_id'] ?? null, 'Especie' => $filters['species'] ?? null,
            'Servicio' => $filters['service_id'] ?? null, 'Tipo de producto' => $filters['product_type'] ?? null];

        return array_filter($summary, fn ($value): bool => $value !== null);
    }
}
