<?php

namespace App\Http\Controllers;

use App\Enums\AuditAction;
use App\Enums\ConcentrationUnit;
use App\Enums\ProductType;
use App\Enums\Species;
use App\Http\Requests\StoreMedicationRequest;
use App\Http\Requests\UpdateMedicationRequest;
use App\Http\Requests\UpdateMedicationStatusRequest;
use App\Models\Medication;
use App\Models\Service;
use App\Models\Vaccine;
use App\Services\AuditLogger;
use App\Support\ClinicSettings;
use App\Support\MedicationData;
use App\Support\ServiceData;
use App\Support\VaccineData;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class MedicationController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Catalogos', [
            'medications' => Medication::query()->orderBy('active_ingredient')->orderBy('id')->get()->map(fn (Medication $medication): array => MedicationData::make($medication))->all(),
            'concentrationUnits' => $this->options(ConcentrationUnit::cases()),
            'vaccines' => Vaccine::query()->orderBy('name')->orderBy('id')->get()->map(fn (Vaccine $vaccine): array => VaccineData::make($vaccine))->all(),
            'productTypes' => $this->options(ProductType::cases()),
            'species' => $this->options(Species::cases()),
            'services' => Service::query()->orderBy('name')->get()->map(fn (Service $service): array => ServiceData::make($service))->all(),
            'clinicSettings' => ClinicSettings::make(),
        ]);
    }

    public function store(StoreMedicationRequest $request, AuditLogger $auditLogger): RedirectResponse
    {
        $medication = DB::transaction(function () use ($request, $auditLogger): Medication {
            $medication = Medication::query()->create($request->validated());
            $auditLogger->log($request->user(), 'catalogo', AuditAction::Create, 'Registró un medicamento en el catálogo.', newValues: $medication->only(['id', 'active_ingredient', 'commercial_name', 'presentation', 'concentration', 'concentration_unit', 'dose_min_mg_kg', 'dose_max_mg_kg', 'is_active']));

            return $medication;
        });

        return to_route('catalogos')->with('success', 'Medicamento registrado correctamente.');
    }

    public function update(UpdateMedicationRequest $request, Medication $medication, AuditLogger $auditLogger): RedirectResponse
    {
        DB::transaction(function () use ($request, $medication, $auditLogger): void {
            $oldValues = $medication->only(['active_ingredient', 'commercial_name', 'presentation', 'concentration', 'concentration_unit', 'dose_min_mg_kg', 'dose_max_mg_kg']);
            $medication->update($request->validated());
            $auditLogger->log($request->user(), 'catalogo', AuditAction::Update, 'Actualizó un medicamento del catálogo.', $oldValues, $medication->fresh()->only(array_keys($oldValues)));
        });

        return to_route('catalogos')->with('success', 'Medicamento actualizado correctamente.');
    }

    public function updateStatus(UpdateMedicationStatusRequest $request, Medication $medication, AuditLogger $auditLogger): RedirectResponse
    {
        DB::transaction(function () use ($request, $medication, $auditLogger): void {
            $oldValue = ['is_active' => $medication->is_active];
            $medication->update(['is_active' => $request->validated('is_active')]);
            $active = $medication->is_active;
            $auditLogger->log($request->user(), 'catalogo', $active ? AuditAction::Activate : AuditAction::Deactivate, $active ? 'Activó un medicamento del catálogo.' : 'Desactivó un medicamento del catálogo.', $oldValue, ['is_active' => $active, 'medication_id' => $medication->id]);
        });

        return to_route('catalogos')->with('success', 'Estado del medicamento actualizado correctamente.');
    }

    /** @param array<int, \BackedEnum> $cases
     * @return list<array{value: string, label: string}>
     */
    private function options(array $cases): array
    {
        return array_map(fn (\BackedEnum $case): array => ['value' => $case->value, 'label' => $case->label()], $cases);
    }
}
