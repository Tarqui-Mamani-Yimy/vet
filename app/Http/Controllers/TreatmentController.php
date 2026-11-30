<?php

namespace App\Http\Controllers;

use App\Enums\AuditAction;
use App\Enums\ConsultationStatus;
use App\Http\Requests\StoreTreatmentRequest;
use App\Models\Consultation;
use App\Models\Medication;
use App\Services\AllergyChecker;
use App\Services\AuditLogger;
use App\Services\DoseCalculator;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;

class TreatmentController extends Controller
{
    public function dose(Request $request, Consultation $consultation, DoseCalculator $calculator, AllergyChecker $allergyChecker): JsonResponse
    {
        Gate::authorize('view', $consultation);
        $data = $request->validate(['medication_id' => ['required', 'integer', 'exists:medications,id']]);
        $medication = Medication::query()->whereKey($data['medication_id'])->where('is_active', true)->firstOrFail();
        $dose = $calculator->calculate($consultation, $medication);

        return response()->json([...$dose, 'allergy' => $allergyChecker->check($consultation->pet, $medication->active_ingredient)]);
    }

    public function store(StoreTreatmentRequest $request, Consultation $consultation, AllergyChecker $allergyChecker, AuditLogger $auditLogger): RedirectResponse
    {
        if ($consultation->status !== ConsultationStatus::Abierta) {
            throw ValidationException::withMessages(['consultation' => 'La consulta está cerrada; no se pueden agregar tratamientos.']);
        }
        Gate::authorize('create', [Consultation::class]);
        $data = $request->validated();
        $medication = isset($data['medication_id']) ? Medication::query()->findOrFail($data['medication_id']) : null;
        if ($medication !== null && ! $medication->is_active) {
            throw ValidationException::withMessages(['medication_id' => 'El medicamento seleccionado está inactivo.']);
        }
        $ingredient = $medication?->active_ingredient ?? $data['medication_name'];
        $allergy = $allergyChecker->check($consultation->pet, $ingredient);
        if ($allergy['matched'] && ! ($data['allergy_confirmed'] ?? false)) {
            throw ValidationException::withMessages(['allergy_confirmed' => 'El paciente tiene alergia registrada a este medicamento. Confirme explícitamente para continuar.']);
        }
        if ($medication !== null && $consultation->weight === null) {
            throw ValidationException::withMessages(['dose_mg' => 'Registre el peso del paciente en la consulta para calcular la dosis.']);
        }

        DB::transaction(function () use ($consultation, $data, $medication, $ingredient, $allergy, $request, $auditLogger): void {
            $treatment = $consultation->treatments()->create([
                'medication_id' => $medication?->id,
                'medication_name' => $medication?->commercial_name ?: ($medication?->active_ingredient ?? $data['medication_name']),
                'active_ingredient' => $medication?->active_ingredient,
                'dose_mg' => $data['dose_mg'],
                'dose_volume' => $medication === null ? null : ($data['dose_volume'] ?? null),
                'volume_unit' => $medication?->concentration_unit->volumeUnit(),
                'route' => $data['route'],
                'frequency' => $data['frequency'],
                'duration_days' => $data['duration_days'],
                'instructions' => $data['instructions'] ?? null,
                'is_manual' => $medication === null,
                'allergy_confirmed' => (bool) ($data['allergy_confirmed'] ?? false),
                'vet_id' => $request->user()->id,
            ]);
            $auditLogger->log($request->user(), 'historia_clinica', AuditAction::TreatmentCreated, 'Registró un tratamiento en la consulta.', newValues: ['treatment_id' => $treatment->id, 'consultation_id' => $consultation->id, 'pet_id' => $consultation->pet_id, 'medication_name' => $treatment->medication_name]);
            if ($allergy['matched']) {
                $auditLogger->log($request->user(), 'historia_clinica', AuditAction::AllergyOverride, 'Continuó el tratamiento pese a una alergia registrada.', newValues: ['treatment_id' => $treatment->id, 'medication' => $ingredient, 'allergies' => $allergy['allergies']]);
            }
        });

        return to_route('clinical.show', $consultation->pet_id)->with('success', 'Tratamiento registrado correctamente.');
    }
}
