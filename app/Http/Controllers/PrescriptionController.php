<?php

namespace App\Http\Controllers;

use App\Models\Pet;
use App\Models\Treatment;
use App\Support\ClinicSettings;
use App\Support\OwnerPetData;
use App\Support\PrescriptionGuard;
use App\Support\TreatmentData;
use Inertia\Inertia;
use Inertia\Response;

class PrescriptionController extends Controller
{
    public function index(Pet $pet): Response
    {
        $pet->load('owner');
        $pet->owner->loadCount('pets');
        $prescriptions = Treatment::query()->whereHas('consultation', fn ($query) => $query->where('pet_id', $pet->id))
            ->with('vet')->orderByDesc('created_at')->orderByDesc('id')->get()->map(fn (Treatment $treatment): array => [
                'id' => $treatment->id,
                'medication_name' => $treatment->medication_name,
                'dose_mg' => $treatment->dose_mg === null ? null : (float) $treatment->dose_mg,
                'frequency' => $treatment->frequency,
                'duration_days' => $treatment->duration_days,
                'vet' => ['id' => $treatment->vet->id, 'name' => $treatment->vet->name],
                'created_at' => $treatment->created_at?->toISOString(),
                'prescription_url' => route('prescriptions.show', $treatment),
            ])->all();

        return Inertia::render('Recetas/Index', ['pet' => OwnerPetData::petData($pet, true), 'owner' => OwnerPetData::ownerData($pet->owner), 'prescriptions' => $prescriptions]);
    }

    public function show(Treatment $treatment, PrescriptionGuard $prescriptionGuard): Response
    {
        $prescriptionGuard->assertReady($treatment);

        $treatment->load(['consultation.pet.owner', 'vet']);
        $pet = $treatment->consultation->pet;
        $pet->owner->loadCount('pets');

        return Inertia::render('Recetas/Show', [
            'clinic' => ClinicSettings::make(),
            'treatment' => TreatmentData::make($treatment),
            'pet' => OwnerPetData::petData($pet, true),
            'owner' => OwnerPetData::ownerData($pet->owner),
            'vet' => ['id' => $treatment->vet->id, 'name' => $treatment->vet->name],
            'issued_at' => $treatment->created_at?->toISOString(),
        ]);
    }
}
