<?php

namespace App\Http\Controllers;

use App\Enums\AuditAction;
use App\Http\Requests\StoreVaccineApplicationRequest;
use App\Mail\VaccineCardMail;
use App\Mail\VaccineReminderMail;
use App\Models\Pet;
use App\Models\Vaccine;
use App\Models\VaccineApplication;
use App\Services\AuditLogger;
use App\Services\NextDoseCalculator;
use App\Services\VaccineAlertService;
use App\Support\ClinicSettings;
use App\Support\OwnerPetData;
use App\Support\VaccineApplicationData;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class VaccinationController extends Controller
{
    public function nextDose(Request $request, Pet $pet, NextDoseCalculator $calculator): JsonResponse
    {
        $data = $request->validate([
            'vaccine_id' => ['required', 'integer', 'exists:vaccines,id'],
            'applied_at' => ['required', 'date', 'before_or_equal:today'],
        ]);
        $vaccine = Vaccine::query()->whereKey($data['vaccine_id'])->where('is_active', true)->firstOrFail();
        if (! in_array($pet->species->value, $vaccine->species, true)) {
            throw ValidationException::withMessages(['vaccine_id' => 'La vacuna no es compatible con la especie del paciente.']);
        }

        return response()->json($calculator->calculate($pet, $vaccine, $data['applied_at']));
    }

    public function store(
        StoreVaccineApplicationRequest $request,
        Pet $pet,
        NextDoseCalculator $calculator,
        AuditLogger $auditLogger,
    ): RedirectResponse {
        $data = $request->validated();
        $vaccine = Vaccine::query()->findOrFail($data['vaccine_id']);
        $dose = $calculator->calculate($pet, $vaccine, $data['applied_at']);
        $manualDateRequired = $dose['requires_manual_date'];

        if ($manualDateRequired) {
            $auditLogger->log($request->user(), 'historia_clinica', AuditAction::VaccineIntervalMissing,
                'Notificó al administrador que la vacuna no tiene intervalo configurado.',
                newValues: ['pet_id' => $pet->id, 'vaccine_id' => $vaccine->id, 'vaccine_name' => $vaccine->name]);
            if (blank($data['next_dose_date'] ?? null)) {
                throw ValidationException::withMessages(['next_dose_date' => 'Ingrese la fecha de la próxima dosis.']);
            }
        }

        DB::transaction(function () use ($data, $dose, $vaccine, $pet, $request, $auditLogger): void {
            $application = $pet->vaccineApplications()->create([
                'vaccine_id' => $vaccine->id,
                'consultation_id' => $data['consultation_id'] ?? null,
                'lot_number' => $data['lot_number'],
                'applied_at' => $data['applied_at'],
                'dose_number' => $dose['dose_number'],
                'next_dose_date' => $dose['scheme_complete'] ? null : ($data['next_dose_date'] ?? $dose['next_dose_date']),
                'scheme_complete' => $dose['scheme_complete'],
                'vet_id' => $request->user()->id,
                'notes' => $data['notes'] ?? null,
            ]);
            $auditLogger->log($request->user(), 'historia_clinica', AuditAction::VaccinationApplied, 'Registró una aplicación de vacuna o antiparasitario.',
                newValues: ['application_id' => $application->id, 'pet_id' => $pet->id, 'vaccine_id' => $vaccine->id, 'dose_number' => $application->dose_number]);
        });

        return to_route('clinical.show', $pet)->with('success', 'Vacuna registrada correctamente.');
    }

    public function card(Pet $pet): Response
    {
        $pet->load('owner');
        $pet->owner->loadCount('pets');
        $applications = $pet->vaccineApplications()->with(['vaccine', 'vet'])
            ->orderByDesc('applied_at')->orderByDesc('id')->get()
            ->map(fn (VaccineApplication $application): array => VaccineApplicationData::make($application))->all();

        return Inertia::render('Vacunas/Carnet', [
            'clinic' => ClinicSettings::make(),
            'pet' => OwnerPetData::petData($pet, true),
            'owner' => OwnerPetData::ownerData($pet->owner),
            'applications' => $applications,
            'message' => $applications === [] ? 'El paciente no registra vacunas aplicadas' : null,
        ]);
    }

    public function emailCard(Request $request, Pet $pet, AuditLogger $auditLogger): RedirectResponse
    {
        if ($pet->vaccineApplications()->doesntExist()) {
            return back()->with('error', 'El paciente no registra vacunas aplicadas.');
        }
        $email = $pet->loadMissing('owner')->owner->email;

        Mail::to($email)->queue(new VaccineCardMail($pet));
        $auditLogger->log($request->user(), 'historia_clinica', AuditAction::VaccineCardEmailed, 'Envió el carnet de vacunas al propietario por correo.', newValues: [
            'pet_id' => $pet->id, 'email' => $email,
        ]);

        return back()->with('success', "Se envió el carnet de vacunas a {$email}.");
    }

    public function emailReminder(Request $request, Pet $pet, VaccineAlertService $alertService, AuditLogger $auditLogger): RedirectResponse
    {
        $dueApplications = $alertService->dueApplications($pet);
        if ($dueApplications->isEmpty()) {
            return back()->with('error', 'El paciente no tiene vacunas pendientes.');
        }
        $email = $pet->loadMissing('owner')->owner->email;

        Mail::to($email)->queue(new VaccineReminderMail($pet, $dueApplications));
        VaccineApplication::query()->whereKey($dueApplications->modelKeys())->update(['reminder_sent_at' => now()]);
        $auditLogger->log($request->user(), 'historia_clinica', AuditAction::VaccineReminderEmailed, 'Envió un recordatorio de vacunas al propietario por correo.', newValues: [
            'pet_id' => $pet->id, 'email' => $email, 'vaccine_application_ids' => $dueApplications->modelKeys(),
        ]);

        return back()->with('success', "Se envió el recordatorio de vacunas a {$email}.");
    }

    public function certificate(VaccineApplication $application): Response
    {
        $application->load(['pet.owner', 'vaccine', 'vet']);
        $application->pet->owner->loadCount('pets');

        return Inertia::render('Vacunas/Certificado', [
            'clinic' => ClinicSettings::make(),
            'pet' => OwnerPetData::petData($application->pet, true),
            'owner' => OwnerPetData::ownerData($application->pet->owner),
            'application' => VaccineApplicationData::make($application),
            'issued_at' => now()->toISOString(),
        ]);
    }
}
