<?php

namespace App\Http\Controllers;

use App\Enums\AuditAction;
use App\Http\Requests\StoreVaccineRequest;
use App\Http\Requests\UpdateVaccineRequest;
use App\Http\Requests\UpdateVaccineStatusRequest;
use App\Models\Vaccine;
use App\Services\AuditLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;

class VaccineCatalogController extends Controller
{
    public function store(StoreVaccineRequest $request, AuditLogger $auditLogger): RedirectResponse
    {
        DB::transaction(function () use ($request, $auditLogger): void {
            $vaccine = Vaccine::query()->create($request->validated());
            $auditLogger->log($request->user(), 'catalogo', AuditAction::Create, 'Registró una vacuna o antiparasitario en el catálogo.',
                newValues: ['vaccine_id' => $vaccine->id, ...$vaccine->only(['name', 'laboratory', 'product_type', 'species', 'doses_count', 'interval_days', 'requires_booster', 'is_active'])]);
        });

        return to_route('catalogos')->with('success', 'Vacuna registrada correctamente.');
    }

    public function update(UpdateVaccineRequest $request, Vaccine $vaccine, AuditLogger $auditLogger): RedirectResponse
    {
        DB::transaction(function () use ($request, $vaccine, $auditLogger): void {
            $fields = ['name', 'laboratory', 'product_type', 'species', 'doses_count', 'interval_days', 'requires_booster'];
            $oldValues = $vaccine->only($fields);
            $vaccine->update($request->validated());
            $auditLogger->log($request->user(), 'catalogo', AuditAction::Update, 'Actualizó una vacuna o antiparasitario del catálogo.',
                $oldValues, $vaccine->fresh()->only($fields));
        });

        return to_route('catalogos')->with('success', 'Vacuna actualizada correctamente.');
    }

    public function updateStatus(UpdateVaccineStatusRequest $request, Vaccine $vaccine, AuditLogger $auditLogger): RedirectResponse
    {
        DB::transaction(function () use ($request, $vaccine, $auditLogger): void {
            $oldValue = ['is_active' => $vaccine->is_active];
            $vaccine->update(['is_active' => $request->validated('is_active')]);
            $active = $vaccine->is_active;
            $auditLogger->log($request->user(), 'catalogo', AuditAction::Status,
                $active ? 'Activó una vacuna o antiparasitario.' : 'Desactivó una vacuna o antiparasitario.',
                $oldValue, ['vaccine_id' => $vaccine->id, 'is_active' => $active]);
        });

        return to_route('catalogos')->with('success', 'Estado de la vacuna actualizado correctamente.');
    }
}
