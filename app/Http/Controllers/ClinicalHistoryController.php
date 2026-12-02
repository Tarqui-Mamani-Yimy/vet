<?php

namespace App\Http\Controllers;

use App\Enums\AdministrationRoute;
use App\Enums\AppointmentStatus;
use App\Enums\AuditAction;
use App\Enums\BackgroundType;
use App\Enums\ConsultationStatus;
use App\Enums\DiagnosisType;
use App\Enums\NoteType;
use App\Enums\StudyType;
use App\Http\Requests\StoreAttachmentRequest;
use App\Http\Requests\StoreBackgroundEntryRequest;
use App\Http\Requests\StoreConsultationNoteRequest;
use App\Http\Requests\StoreConsultationRequest;
use App\Http\Requests\SyncConsultationServicesRequest;
use App\Http\Requests\UpdateConsultationRequest;
use App\Http\Requests\VoidAttachmentRequest;
use App\Models\Appointment;
use App\Models\Attachment;
use App\Models\BackgroundEntry;
use App\Models\Consultation;
use App\Models\ConsultationNote;
use App\Models\Medication;
use App\Models\Pet;
use App\Models\Service;
use App\Models\Treatment;
use App\Models\User;
use App\Models\Vaccine;
use App\Models\VaccineApplication;
use App\Services\AuditLogger;
use App\Services\VaccineAlertService;
use App\Support\MedicationData;
use App\Support\OwnerPetData;
use App\Support\TreatmentData;
use App\Support\VaccineApplicationData;
use App\Support\VaccineData;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ClinicalHistoryController extends Controller
{
    public function index(): Response
    {
        $recentPets = Pet::query()
            ->whereHas('consultations')
            ->with('owner')
            ->withMax('consultations', 'created_at')
            ->orderByDesc('consultations_max_created_at')
            ->orderByDesc('id')
            ->limit(10)
            ->get()
            ->map(fn (Pet $pet): array => [
                'id' => $pet->id,
                'name' => $pet->name,
                'species_label' => $pet->species->label(),
                'owner' => ['id' => $pet->owner->id, 'full_name' => $pet->owner->full_name],
                'last_consultation_at' => $pet->consultations_max_created_at,
            ])->all();

        return Inertia::render('Expediente/Index', ['recentPets' => $recentPets]);
    }

    public function show(Request $request, Pet $pet, VaccineAlertService $vaccineAlertService): Response
    {
        $appointmentId = filter_var($request->query('appointment_id'), FILTER_VALIDATE_INT);
        $pet->load('owner');
        $pet->owner->loadCount('pets');
        $background = $pet->backgroundEntries()->with('vet')->orderByDesc('created_at')->orderByDesc('id')->get()
            ->map(fn (BackgroundEntry $entry): array => $this->backgroundData($entry))->all();
        $consultations = $pet->consultations()->with([
            'vet',
            'notes' => fn ($query) => $query->with(['vet', 'treatment'])->orderBy('created_at')->orderBy('id'),
            'attachments' => fn ($query) => $query->with('vet')->whereNull('voided_at')->orderBy('created_at')->orderBy('id'),
            'treatments' => fn ($query) => $query->with('vet')->orderBy('created_at')->orderBy('id'),
            'services.service',
        ])->orderByDesc('created_at')->orderByDesc('id')->get()
            ->map(fn (Consultation $consultation): array => $this->consultationData($consultation))->all();
        $treatments = Treatment::query()
            ->whereHas('consultation', fn ($query) => $query->where('pet_id', $pet->id))
            ->with('vet')
            ->orderByDesc('created_at')->orderByDesc('id')->get()
            ->map(fn ($treatment): array => TreatmentData::make($treatment))->all();
        $openConsultationId = $pet->consultations()->where('status', ConsultationStatus::Abierta)->value('id');
        $appointment = $appointmentId === false || $appointmentId === null || $openConsultationId !== null
            ? null
            : $this->startableAppointment($pet, $appointmentId, $request->user());
        $vaccinations = $pet->vaccineApplications()->with(['vaccine', 'vet'])
            ->orderByDesc('applied_at')->orderByDesc('id')->get()
            ->map(fn (VaccineApplication $application): array => VaccineApplicationData::make($application))->all();

        return Inertia::render('Expediente/Show', [
            'pet' => OwnerPetData::petData($pet, includeCurrentWeight: true),
            'owner' => OwnerPetData::ownerData($pet->owner),
            'background' => $background,
            'consultations' => $consultations,
            'appointment' => $appointment === null ? null : ['id' => $appointment->id, 'reason' => $appointment->reason],
            'openConsultationId' => $openConsultationId,
            'diagnosisTypes' => $this->options(DiagnosisType::cases()),
            'noteTypes' => $this->options(NoteType::cases()),
            'backgroundTypes' => $this->options(BackgroundType::cases()),
            'studyTypes' => $this->options(StudyType::cases()),
            'medications' => Medication::query()->where('is_active', true)->orderBy('active_ingredient')->get()->map(fn (Medication $medication): array => MedicationData::make($medication))->all(),
            'routes' => $this->options(AdministrationRoute::cases()),
            'treatments' => $treatments,
            'serviceOptions' => Service::query()->where('is_active', true)->orderBy('name')->get()
                ->map(fn (Service $service): array => ['id' => $service->id, 'name' => $service->name, 'price' => $service->price])->all(),
            'vaccines' => Vaccine::query()->where('is_active', true)->orderBy('name')->get()
                ->filter(fn (Vaccine $vaccine): bool => in_array($pet->species->value, $vaccine->species, true))
                ->map(fn (Vaccine $vaccine): array => VaccineData::make($vaccine))->values()->all(),
            'vaccinations' => $vaccinations,
            'vaccineAlerts' => $vaccineAlertService->forPet($pet),
            'vaccinationCardUrl' => route('vaccinations.card', $pet),
        ]);
    }

    public function store(StoreConsultationRequest $request, Pet $pet, AuditLogger $auditLogger): RedirectResponse
    {
        $data = $request->validated();
        $consultation = DB::transaction(function () use ($data, $pet, $request, $auditLogger): Consultation {
            $this->assertConsultationCanStart(Pet::query()->lockForUpdate()->findOrFail($pet->id), (int) $data['appointment_id'], $request->user());
            $consultation = $pet->consultations()->create([
                ...$data,
                'vet_id' => $request->user()->id,
                'status' => ConsultationStatus::Abierta,
            ]);
            $pet->update(['current_weight' => $consultation->weight]);
            $auditLogger->log($request->user(), 'historia_clinica', AuditAction::ConsultationCreated, 'Registró una consulta clínica.',
                newValues: ['consultation_id' => $consultation->id, 'pet_id' => $pet->id, 'weight' => $consultation->weight]);

            return $consultation;
        });

        return to_route('clinical.show', $pet)->with('success', 'Consulta registrada correctamente.');
    }

    /**
     * A consultation starts only from the vet's own waiting appointment ("Atender" in the queue),
     * one per appointment, and a pet never has two open consultations. Call it with the pet row locked.
     *
     * @throws ValidationException
     */
    private function assertConsultationCanStart(Pet $pet, int $appointmentId, User $vet): void
    {
        $openConsultationId = $pet->consultations()->where('status', ConsultationStatus::Abierta)->value('id');
        if ($openConsultationId !== null) {
            throw ValidationException::withMessages([
                'appointment_id' => "El paciente ya tiene una consulta abierta (#{$openConsultationId}). Ciérrela antes de iniciar otra.",
            ]);
        }

        if ($this->startableAppointment($pet, $appointmentId, $vet) === null) {
            throw ValidationException::withMessages(['appointment_id' => 'La cita no está en espera en su cola de atención.']);
        }
    }

    private function startableAppointment(Pet $pet, int $appointmentId, User $vet): ?Appointment
    {
        return $pet->appointments()->whereKey($appointmentId)
            ->where('vet_id', $vet->id)
            ->where('status', AppointmentStatus::EnEspera)
            ->whereDoesntHave('consultations')
            ->first();
    }

    public function update(UpdateConsultationRequest $request, Consultation $consultation, AuditLogger $auditLogger): RedirectResponse
    {
        abort_if(
            $consultation->status === ConsultationStatus::Cerrada,
            403,
            'La consulta está cerrada y no puede modificarse. Registre una nota aclaratoria.',
        );
        Gate::authorize('update', $consultation);
        $oldValues = $consultation->only(['reason', 'anamnesis', 'weight', 'temperature', 'heart_rate', 'respiratory_rate', 'physical_exam', 'diagnosis', 'diagnosis_type']);
        $data = $request->validated();

        DB::transaction(function () use ($consultation, $data, $oldValues, $request, $auditLogger): void {
            $consultation->update($data);
            $this->syncCurrentWeight($consultation->pet);
            $auditLogger->log($request->user(), 'historia_clinica', AuditAction::ConsultationUpdated, 'Actualizó una consulta clínica.',
                $oldValues, $consultation->fresh()->only(array_keys($oldValues)));
        });

        return to_route('clinical.show', $consultation->pet_id)->with('success', 'Consulta actualizada correctamente.');
    }

    public function close(Request $request, Consultation $consultation, AuditLogger $auditLogger): RedirectResponse
    {
        Gate::authorize('close', $consultation);
        if (blank($consultation->diagnosis)) {
            throw ValidationException::withMessages([
                'diagnosis' => 'Registre el diagnóstico antes de cerrar la consulta.',
            ]);
        }

        DB::transaction(function () use ($consultation, $request, $auditLogger): void {
            $consultation->update(['status' => ConsultationStatus::Cerrada, 'closed_at' => now()]);
            if ($consultation->appointment_id !== null) {
                $appointment = $consultation->appointment;
                if ($appointment?->status === AppointmentStatus::EnEspera
                    && $appointment->pet_id === $consultation->pet_id) {
                    $appointment->update(['status' => AppointmentStatus::Atendida]);
                }
            }
            $auditLogger->log($request->user(), 'historia_clinica', AuditAction::ConsultationClosed, 'Cerró una consulta clínica.',
                ['status' => ConsultationStatus::Abierta->value],
                ['status' => ConsultationStatus::Cerrada->value, 'closed_at' => $consultation->closed_at?->toISOString()]);
        });

        return to_route('clinical.show', $consultation->pet_id)->with('success', 'Consulta cerrada correctamente.');
    }

    public function storeNote(StoreConsultationNoteRequest $request, Consultation $consultation, AuditLogger $auditLogger): RedirectResponse
    {
        $data = $request->validated();
        $note = DB::transaction(function () use ($consultation, $data, $request, $auditLogger): ConsultationNote {
            $type = $consultation->status === ConsultationStatus::Cerrada ? NoteType::Aclaratoria : NoteType::from($data['type']);
            $note = $consultation->notes()->create([
                'type' => $type,
                'body' => $data['body'],
                'treatment_id' => $data['treatment_id'] ?? null,
                'vet_id' => $request->user()->id,
            ]);
            $auditLogger->log($request->user(), 'historia_clinica', AuditAction::NoteCreated, 'Registró una nota clínica.',
                newValues: [
                    'consultation_id' => $consultation->id,
                    'note_id' => $note->id,
                    'type' => $type->value,
                    'treatment_id' => $note->treatment_id,
                ]);

            return $note;
        });

        return to_route('clinical.show', $consultation->pet_id)->with('success', 'Nota registrada correctamente.');
    }

    public function syncServices(SyncConsultationServicesRequest $request, Consultation $consultation, AuditLogger $auditLogger): RedirectResponse
    {
        $items = $request->validated()['items'] ?? [];

        DB::transaction(function () use ($consultation, $items, $request, $auditLogger): void {
            $consultation->services()->delete();
            $consultation->services()->createMany($items);
            $auditLogger->log($request->user(), 'historia_clinica', AuditAction::ServicesUpdated, 'Actualizó los servicios de una consulta.',
                newValues: ['consultation_id' => $consultation->id, 'items' => $items]);
        });

        return to_route('clinical.show', $consultation->pet_id)->with('success', 'Servicios actualizados correctamente.');
    }

    public function storeBackground(StoreBackgroundEntryRequest $request, Pet $pet, AuditLogger $auditLogger): RedirectResponse
    {
        $data = $request->validated();
        $entry = DB::transaction(function () use ($pet, $data, $request, $auditLogger): BackgroundEntry {
            $entry = $pet->backgroundEntries()->create([...$data, 'vet_id' => $request->user()->id]);
            $auditLogger->log($request->user(), 'historia_clinica', AuditAction::BackgroundCreated, 'Registró un antecedente clínico.',
                newValues: ['pet_id' => $pet->id, 'background_entry_id' => $entry->id, 'type' => $entry->type->value]);

            return $entry;
        });

        return to_route('clinical.show', $pet)->with('success', 'Antecedente registrado correctamente.');
    }

    public function storeAttachment(StoreAttachmentRequest $request, Consultation $consultation, AuditLogger $auditLogger): RedirectResponse
    {
        $file = $request->file('file');
        $path = $file->storeAs('attachments/'.$consultation->pet_id, Str::uuid().'.'.$file->extension(), 'local');
        if (! is_string($path)) {
            throw new RuntimeException('Unable to store clinical attachment.');
        }
        $data = $request->validated();

        try {
            DB::transaction(function () use ($consultation, $file, $path, $data, $request, $auditLogger): void {
                $attachment = $consultation->attachments()->create([
                    'vet_id' => $request->user()->id,
                    'study_type' => $data['study_type'],
                    'original_name' => $file->getClientOriginalName(),
                    'path' => $path,
                    'mime_type' => $file->getMimeType() ?? 'application/octet-stream',
                    'size' => $file->getSize(),
                ]);
                $auditLogger->log($request->user(), 'historia_clinica', AuditAction::AttachmentUploaded, 'Adjuntó un estudio a la consulta.',
                    newValues: ['consultation_id' => $consultation->id, 'attachment_id' => $attachment->id, 'study_type' => $attachment->study_type->value]);
            });
        } catch (\Throwable $exception) {
            Storage::disk('local')->delete($path);
            throw $exception;
        }

        return to_route('clinical.show', $consultation->pet_id)->with('success', 'Adjunto cargado correctamente.');
    }

    public function showAttachment(Attachment $attachment): StreamedResponse
    {
        abort_if($attachment->voided_at !== null, 404);
        abort_unless(Storage::disk('local')->exists($attachment->path), 404);
        Gate::authorize('view', $attachment->consultation);

        return Storage::disk('local')->response($attachment->path, $attachment->original_name, [
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    public function voidAttachment(VoidAttachmentRequest $request, Attachment $attachment, AuditLogger $auditLogger): RedirectResponse
    {
        abort_if($attachment->voided_at !== null, 404);
        DB::transaction(function () use ($attachment, $request, $auditLogger): void {
            $attachment->update(['voided_at' => now(), 'void_reason' => $request->validated('reason')]);
            $auditLogger->log($request->user(), 'historia_clinica', AuditAction::AttachmentVoided, 'Anuló un adjunto clínico.',
                ['voided_at' => null], ['attachment_id' => $attachment->id, 'void_reason' => $attachment->void_reason]);
        });

        return to_route('clinical.show', $attachment->consultation->pet_id)->with('success', 'Adjunto anulado correctamente.');
    }

    public function weightHistory(Request $request, Pet $pet): JsonResponse
    {
        $filters = $request->validate([
            'from' => ['nullable', 'date'],
            'to' => ['nullable', 'date', 'after_or_equal:from'],
        ]);
        $consultations = $pet->consultations()
            ->whereNotNull('weight')
            ->when(isset($filters['from']), fn ($query) => $query->whereDate('created_at', '>=', $filters['from']))
            ->when(isset($filters['to']), fn ($query) => $query->whereDate('created_at', '<=', $filters['to']))
            ->orderBy('created_at')->orderBy('id')->get(['id', 'weight', 'created_at']);
        $previousWeight = null;
        $points = $consultations->map(function (Consultation $consultation) use (&$previousWeight): array {
            $weight = (float) $consultation->weight;
            $variation = $previousWeight === null ? null : round($weight - $previousWeight, 2);
            $previousWeight = $weight;

            return [
                'date' => $consultation->created_at->toDateString(),
                'weight' => $weight,
                'variation' => $variation,
            ];
        })->all();

        return response()->json([
            'points' => $points,
            'message' => count($points) < 2 ? 'No hay datos suficientes para mostrar la evolución' : null,
        ]);
    }

    /** @param  array<int, \BackedEnum>  $cases
     * @return list<array{value: string, label: string}>
     */
    private function options(array $cases): array
    {
        return array_map(fn (\BackedEnum $case): array => [
            'value' => $case->value,
            'label' => $case->label(),
        ], $cases);
    }

    /** @return array<string, mixed> */
    private function consultationData(Consultation $consultation): array
    {
        return [
            'id' => $consultation->id,
            'pet_id' => $consultation->pet_id,
            'appointment_id' => $consultation->appointment_id,
            'vet' => ['id' => $consultation->vet->id, 'name' => $consultation->vet->name],
            'status' => $consultation->status->value,
            'status_label' => $consultation->status->label(),
            'reason' => $consultation->reason,
            'anamnesis' => $consultation->anamnesis,
            'weight' => $consultation->weight === null ? null : (float) $consultation->weight,
            'temperature' => (float) $consultation->temperature,
            'heart_rate' => $consultation->heart_rate,
            'respiratory_rate' => $consultation->respiratory_rate,
            'physical_exam' => $consultation->physical_exam,
            'diagnosis' => $consultation->diagnosis,
            'diagnosis_type' => $consultation->diagnosis_type?->value,
            'diagnosis_type_label' => $consultation->diagnosis_type?->label(),
            'created_at' => $consultation->created_at?->toISOString(),
            'closed_at' => $consultation->closed_at?->toISOString(),
            'can_edit' => Gate::allows('update', $consultation),
            'notes' => $consultation->notes->map(fn (ConsultationNote $note): array => [
                'id' => $note->id,
                'type' => $note->type->value,
                'type_label' => $note->type->label(),
                'body' => $note->body,
                'treatment_id' => $note->treatment_id,
                'treatment_label' => $note->treatment?->medication_name,
                'vet' => ['id' => $note->vet->id, 'name' => $note->vet->name],
                'created_at' => $note->created_at?->toISOString(),
            ])->all(),
            'attachments' => $consultation->attachments->map(fn (Attachment $attachment): array => $this->attachmentData($attachment))->all(),
            'treatments' => $consultation->treatments->map(fn ($treatment): array => TreatmentData::make($treatment))->all(),
            'services' => $consultation->services->map(fn ($consultationService): array => [
                'service_id' => $consultationService->service_id,
                'name' => $consultationService->service->name,
                'price' => $consultationService->service->price,
                'quantity' => $consultationService->quantity,
            ])->all(),
        ];
    }

    /** @return array<string, mixed> */
    private function backgroundData(BackgroundEntry $entry): array
    {
        return [
            'id' => $entry->id,
            'type' => $entry->type->value,
            'type_label' => $entry->type->label(),
            'description' => $entry->description,
            'vet' => ['id' => $entry->vet->id, 'name' => $entry->vet->name],
            'created_at' => $entry->created_at?->toISOString(),
        ];
    }

    /** @return array<string, mixed> */
    private function attachmentData(Attachment $attachment): array
    {
        return [
            'id' => $attachment->id,
            'consultation_id' => $attachment->consultation_id,
            'study_type' => $attachment->study_type->value,
            'study_type_label' => $attachment->study_type->label(),
            'original_name' => $attachment->original_name,
            'mime_type' => $attachment->mime_type,
            'size' => $attachment->size,
            'vet' => ['id' => $attachment->vet->id, 'name' => $attachment->vet->name],
            'created_at' => $attachment->created_at?->toISOString(),
            'url' => route('attachments.show', $attachment),
        ];
    }

    private function syncCurrentWeight(Pet $pet): void
    {
        $latest = $pet->consultations()->orderByDesc('created_at')->orderByDesc('id')->first();
        if ($latest !== null) {
            $pet->update(['current_weight' => $latest->weight]);
        }
    }
}
