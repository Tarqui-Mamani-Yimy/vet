<?php

namespace Tests\Feature;

use App\Enums\AppointmentStatus;
use App\Enums\PetStatus;
use App\Enums\Role;
use App\Models\Appointment;
use App\Models\AuditLog;
use App\Models\Pet;
use App\Models\Treatment;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ClinicalHistoryTest extends TestCase
{
    use RefreshDatabase;

    public function test_veterinarian_can_view_clinical_history_and_recently_consulted_patients(): void
    {
        $vet = $this->makeUser(Role::Veterinario);
        $pet = $this->makePet();
        $this->actingAs($vet);
        $this->post('/mascotas/'.$pet->id.'/antecedentes', [
            'type' => 'alergia', 'description' => 'Alergia destacada',
        ])->assertRedirect();
        $consultation = $this->createConsultation($pet);

        $this->get('/mascotas/'.$pet->id.'/historia')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Expediente/Show')
                ->has('pet.current_weight')
                ->where('pet.id', $pet->id)
                ->where('pet.species_label', $pet->species->label())
                ->where('pet.sex_label', $pet->sex->label())
                ->where('pet.status_label', $pet->status->label())
                ->where('pet.age_label', $pet->age_label)
                ->where('owner.id', $pet->owner_id)
                ->where('owner.full_name', $pet->owner->full_name)
                ->where('owner.pets_count', 1)
                ->where('background.0.type', 'alergia')
                ->where('background.0.description', 'Alergia destacada')
                ->has('consultations', 1)
                ->where('consultations.0.id', $consultation)
                ->has('diagnosisTypes')
                ->has('noteTypes')
                ->has('backgroundTypes')
                ->has('studyTypes'));

        $this->get('/expediente')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Expediente/Index')
                ->where('recentPets.0.id', $pet->id)
                ->where('recentPets.0.owner.full_name', $pet->owner->full_name));

        $emptyPet = $this->makePet();
        $this->get('/mascotas/'.$emptyPet->id.'/historia')
            ->assertInertia(fn (Assert $page) => $page->has('consultations', 0));
    }

    public function test_foreign_appointment_id_renders_clinical_history_with_no_selected_appointment(): void
    {
        $vet = $this->makeUser(Role::Veterinario);
        $pet = $this->makePet();
        $foreignPet = $this->makePet();
        $appointment = Appointment::factory()->for($foreignPet)->for($vet, 'vet')->create();

        $this->actingAs($vet)
            ->get('/mascotas/'.$pet->id.'/historia?appointment_id='.$appointment->id)
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('appointment', null));
    }

    public function test_consultation_requires_weight_and_temperature_and_updates_current_weight(): void
    {
        $vet = $this->makeUser(Role::Veterinario);
        $pet = $this->makePet();
        $this->actingAs($vet);

        $this->post('/mascotas/'.$pet->id.'/consultas', $this->consultationData(['weight' => null, 'temperature' => null]))
            ->assertSessionHasErrors(['weight', 'temperature']);
        $this->assertDatabaseCount('consultations', 0);

        $appointment = $this->waitingAppointment($pet, $vet);
        $this->post('/mascotas/'.$pet->id.'/consultas', $this->consultationData(['weight' => 12.35, 'temperature' => 38, 'appointment_id' => $appointment->id]))
            ->assertRedirect('/mascotas/'.$pet->id.'/historia');
        $this->assertDatabaseHas('consultations', ['pet_id' => $pet->id, 'appointment_id' => $appointment->id]);

        $this->assertSame('12.35', (string) $pet->fresh()->current_weight);
        $this->assertDatabaseHas('audit_logs', ['module' => 'historia_clinica', 'action' => 'consultation_created']);
    }

    public function test_a_consultation_can_only_start_from_the_vets_own_waiting_appointment(): void
    {
        $vet = $this->makeUser(Role::Veterinario);
        $otherVet = $this->makeUser(Role::Veterinario);
        $pet = $this->makePet();
        $this->actingAs($vet);
        $scheduled = Appointment::factory()->for($pet)->for($vet, 'vet')->create(['scheduled_date' => now()->toDateString(), 'scheduled_time' => '15:00']);
        $othersQueue = $this->waitingAppointment($pet, $otherVet);

        $this->post('/mascotas/'.$pet->id.'/consultas', $this->consultationData())
            ->assertSessionHasErrors(['appointment_id' => 'Inicie la consulta desde la cola de atención con «Atender».']);
        foreach ([$scheduled, $othersQueue] as $appointment) {
            $this->post('/mascotas/'.$pet->id.'/consultas', $this->consultationData(['appointment_id' => $appointment->id]))
                ->assertSessionHasErrors(['appointment_id' => 'La cita no está en espera en su cola de atención.']);
        }
        $this->assertDatabaseCount('consultations', 0);
        $this->get('/mascotas/'.$pet->id.'/historia?appointment_id='.$othersQueue->id)
            ->assertInertia(fn (Assert $page) => $page->where('appointment', null)->where('openConsultationId', null));
    }

    public function test_a_pet_cannot_have_two_open_consultations_or_reuse_an_appointment(): void
    {
        $vet = $this->makeUser(Role::Veterinario);
        $pet = $this->makePet();
        $this->actingAs($vet);
        $firstAppointment = $this->waitingAppointment($pet, $vet);
        $openId = $this->createConsultation($pet, ['appointment_id' => $firstAppointment->id]);

        $this->post('/mascotas/'.$pet->id.'/consultas', $this->consultationData(['appointment_id' => $this->waitingAppointment($pet, $vet)->id]))
            ->assertSessionHasErrors(['appointment_id' => "El paciente ya tiene una consulta abierta (#{$openId}). Ciérrela antes de iniciar otra."]);
        $this->get('/mascotas/'.$pet->id.'/historia?appointment_id='.$firstAppointment->id)
            ->assertInertia(fn (Assert $page) => $page->where('appointment', null)->where('openConsultationId', $openId));

        $this->post('/consultas/'.$openId.'/cerrar')->assertRedirect();
        $this->post('/mascotas/'.$pet->id.'/consultas', $this->consultationData(['appointment_id' => $firstAppointment->id]))
            ->assertSessionHasErrors(['appointment_id' => 'La cita no está en espera en su cola de atención.']);
        $this->assertDatabaseCount('consultations', 1);
    }

    public function test_dead_or_discharged_pet_cannot_receive_a_consultation(): void
    {
        $vet = $this->makeUser(Role::Veterinario);
        $this->actingAs($vet);

        foreach ([PetStatus::Fallecido, PetStatus::Baja] as $status) {
            $pet = $this->makePet(['status' => $status]);
            $this->post('/mascotas/'.$pet->id.'/consultas', $this->consultationData())
                ->assertSessionHasErrors([
                    'pet_id' => 'El paciente está registrado como fallecido o dado de baja y no puede recibir nuevas consultas.',
                ]);
        }

        $this->assertDatabaseCount('consultations', 0);
    }

    public function test_closed_consultation_cannot_be_updated_and_only_its_author_can_edit_or_close(): void
    {
        $author = $this->makeUser(Role::Veterinario);
        $otherVet = $this->makeUser(Role::Veterinario);
        $pet = $this->makePet();
        $this->actingAs($author);
        $consultationId = $this->createConsultation($pet);

        $this->actingAs($otherVet)->put('/consultas/'.$consultationId, $this->consultationData())
            ->assertForbidden();
        $this->post('/consultas/'.$consultationId.'/cerrar')->assertForbidden();

        $this->actingAs($author)->post('/consultas/'.$consultationId.'/cerrar')->assertRedirect();
        $response = $this->put('/consultas/'.$consultationId, $this->consultationData(['reason' => 'Edited']))
            ->assertForbidden();
        $response->assertSee('La consulta está cerrada y no puede modificarse. Registre una nota aclaratoria.');
        $this->assertDatabaseHas('consultations', ['id' => $consultationId, 'reason' => 'Control']);
        $this->assertDatabaseHas('audit_logs', ['module' => 'historia_clinica', 'action' => 'consultation_closed']);
    }

    public function test_consultation_author_can_update_an_open_consultation_and_update_is_audited(): void
    {
        $vet = $this->makeUser(Role::Veterinario);
        $pet = $this->makePet();
        $this->actingAs($vet);
        $consultationId = $this->createConsultation($pet);

        $this->put('/consultas/'.$consultationId, $this->consultationData(['reason' => 'Control actualizado', 'temperature' => 38]))
            ->assertRedirect();

        $this->assertDatabaseHas('consultations', ['id' => $consultationId, 'reason' => 'Control actualizado']);
        $this->assertDatabaseHas('audit_logs', ['module' => 'historia_clinica', 'action' => 'consultation_updated']);
    }

    public function test_closing_consultation_requires_diagnosis(): void
    {
        $vet = $this->makeUser(Role::Veterinario);
        $pet = $this->makePet();
        $this->actingAs($vet);
        $consultationId = $this->createConsultation($pet, ['diagnosis' => null, 'diagnosis_type' => null]);

        $this->post('/consultas/'.$consultationId.'/cerrar')
            ->assertSessionHasErrors(['diagnosis' => 'Registre el diagnóstico antes de cerrar la consulta.']);
        $this->assertDatabaseHas('consultations', ['id' => $consultationId, 'status' => 'abierta', 'closed_at' => null]);
    }

    public function test_closed_consultation_note_is_an_aclaratoria_and_empty_notes_are_rejected(): void
    {
        $vet = $this->makeUser(Role::Veterinario);
        $pet = $this->makePet();
        $this->actingAs($vet);
        $consultationId = $this->createConsultation($pet);
        $this->post('/consultas/'.$consultationId.'/cerrar');

        $this->post('/consultas/'.$consultationId.'/notas', ['type' => 'evolucion', 'body' => ''])
            ->assertSessionHasErrors('body');
        $this->assertDatabaseCount('consultation_notes', 0);

        $this->post('/consultas/'.$consultationId.'/notas', ['type' => 'evolucion', 'body' => 'Aclaración clínica'])
            ->assertRedirect();

        $this->assertDatabaseHas('consultation_notes', [
            'consultation_id' => $consultationId, 'type' => 'aclaratoria', 'body' => 'Aclaración clínica', 'vet_id' => $vet->id,
        ]);
        $this->assertDatabaseHas('audit_logs', ['module' => 'historia_clinica', 'action' => 'note_created']);
    }

    public function test_note_can_reference_a_treatment_from_its_consultation_and_exposes_treatment_data(): void
    {
        $vet = $this->makeUser(Role::Veterinario);
        $pet = $this->makePet();
        $this->actingAs($vet);
        $consultationId = $this->createConsultation($pet);
        $treatment = Treatment::factory()->create([
            'consultation_id' => $consultationId,
            'vet_id' => $vet->id,
            'medication_name' => 'Amoxicilina',
        ]);

        $this->post('/consultas/'.$consultationId.'/notas', [
            'type' => 'evolucion',
            'body' => 'Mejoría clínica',
            'treatment_id' => $treatment->id,
        ])->assertRedirect();

        $this->assertDatabaseHas('consultation_notes', [
            'consultation_id' => $consultationId,
            'treatment_id' => $treatment->id,
            'body' => 'Mejoría clínica',
        ]);
        $this->get('/mascotas/'.$pet->id.'/historia')->assertInertia(fn (Assert $page) => $page
            ->where('consultations.0.notes.0.treatment_id', $treatment->id)
            ->where('consultations.0.notes.0.treatment_label', 'Amoxicilina'));
        $this->assertDatabaseHas('audit_logs', [
            'module' => 'historia_clinica',
            'action' => 'note_created',
        ]);
        $this->assertSame($treatment->id, AuditLog::query()->latest('id')->first()->new_values['treatment_id']);
    }

    public function test_note_rejects_a_treatment_from_another_consultation(): void
    {
        $vet = $this->makeUser(Role::Veterinario);
        $pet = $this->makePet();
        $this->actingAs($vet);
        $otherConsultationId = $this->createConsultation($pet);
        $this->post('/consultas/'.$otherConsultationId.'/cerrar')->assertRedirect();
        $consultationId = $this->createConsultation($pet);
        $treatment = Treatment::factory()->create([
            'consultation_id' => $otherConsultationId,
            'vet_id' => $vet->id,
        ]);

        $this->post('/consultas/'.$consultationId.'/notas', [
            'type' => 'evolucion',
            'body' => 'Nota inválida',
            'treatment_id' => $treatment->id,
        ])->assertSessionHasErrors('treatment_id');

        $this->assertDatabaseCount('consultation_notes', 0);
    }

    public function test_note_without_treatment_remains_general_and_exposes_null_treatment_data(): void
    {
        $vet = $this->makeUser(Role::Veterinario);
        $pet = $this->makePet();
        $this->actingAs($vet);
        $consultationId = $this->createConsultation($pet);

        $this->post('/consultas/'.$consultationId.'/notas', [
            'type' => 'evolucion',
            'body' => 'Seguimiento general',
        ])->assertRedirect();

        $this->assertDatabaseHas('consultation_notes', [
            'consultation_id' => $consultationId,
            'treatment_id' => null,
            'body' => 'Seguimiento general',
        ]);
        $this->get('/mascotas/'.$pet->id.'/historia')->assertInertia(fn (Assert $page) => $page
            ->where('consultations.0.notes.0.treatment_id', null)
            ->where('consultations.0.notes.0.treatment_label', null));
    }

    public function test_veterinarian_can_add_background_and_attachments_that_are_audited(): void
    {
        Storage::fake('local');
        $vet = $this->makeUser(Role::Veterinario);
        $pet = $this->makePet();
        $this->actingAs($vet);
        $consultationId = $this->createConsultation($pet);

        $this->post('/mascotas/'.$pet->id.'/antecedentes', [
            'type' => 'alergia', 'description' => 'Alergia al polen',
        ])->assertRedirect();
        $this->post('/consultas/'.$consultationId.'/cerrar')->assertRedirect();
        $this->post('/consultas/'.$consultationId.'/adjuntos', [
            'study_type' => 'laboratorio', 'file' => UploadedFile::fake()->create('analysis.pdf', 20, 'application/pdf'),
        ])->assertRedirect();

        $this->assertDatabaseHas('background_entries', ['pet_id' => $pet->id, 'type' => 'alergia', 'description' => 'Alergia al polen']);
        $attachment = DB::table('attachments')->first();
        $this->assertNotNull($attachment);
        Storage::disk('local')->assertExists($attachment->path);
        $attachmentResponse = $this->get('/adjuntos/'.$attachment->id)->assertOk();
        $this->assertStringStartsWith('inline;', $attachmentResponse->headers->get('Content-Disposition'));
        $this->get('/mascotas/'.$pet->id.'/historia')->assertInertia(fn (Assert $page) => $page
            ->where('consultations.0.attachments.0.url', route('attachments.show', $attachment->id)));
        $this->assertDatabaseHas('audit_logs', ['module' => 'historia_clinica', 'action' => 'background_created']);
        $this->assertDatabaseHas('audit_logs', ['module' => 'historia_clinica', 'action' => 'attachment_uploaded']);
    }

    public function test_invalid_attachment_type_and_size_are_rejected(): void
    {
        Storage::fake('local');
        $vet = $this->makeUser(Role::Veterinario);
        $pet = $this->makePet();
        $this->actingAs($vet);
        $consultationId = $this->createConsultation($pet);

        foreach ([
            UploadedFile::fake()->create('notes.txt', 1, 'text/plain'),
            UploadedFile::fake()->create('large.pdf', 10241, 'application/pdf'),
        ] as $file) {
            $this->post('/consultas/'.$consultationId.'/adjuntos', ['study_type' => 'laboratorio', 'file' => $file])
                ->assertSessionHasErrors([
                    'file' => 'Solo se permiten archivos PDF, JPG o PNG de hasta 10 MB.',
                ]);
        }

        $this->assertDatabaseCount('attachments', 0);
        $this->assertDatabaseMissing('audit_logs', ['module' => 'historia_clinica', 'action' => 'attachment_uploaded']);
    }

    public function test_voided_attachment_is_hidden_and_returns_not_found(): void
    {
        Storage::fake('local');
        $vet = $this->makeUser(Role::Veterinario);
        $pet = $this->makePet();
        $this->actingAs($vet);
        $consultationId = $this->createConsultation($pet);
        $this->post('/consultas/'.$consultationId.'/adjuntos', [
            'study_type' => 'radiografia', 'file' => UploadedFile::fake()->create('image.jpg', 15, 'image/jpeg'),
        ])->assertRedirect();
        $attachmentId = DB::table('attachments')->value('id');

        $this->post('/adjuntos/'.$attachmentId.'/anular', ['reason' => 'Archivo incorrecto'])->assertRedirect();
        $this->get('/adjuntos/'.$attachmentId)->assertNotFound();
        $this->get('/mascotas/'.$pet->id.'/historia')->assertInertia(fn (Assert $page) => $page
            ->where('consultations.0.attachments', []));

        $this->assertDatabaseHas('attachments', ['id' => $attachmentId]);
        $this->assertNotNull(DB::table('attachments')->where('id', $attachmentId)->value('voided_at'));
        $this->assertDatabaseHas('audit_logs', ['module' => 'historia_clinica', 'action' => 'attachment_voided']);
    }

    public function test_weight_history_shows_variation_and_single_point_message(): void
    {
        $vet = $this->makeUser(Role::Veterinario);
        $pet = $this->makePet();
        $this->actingAs($vet);
        $this->travelTo(now()->startOfDay());
        $firstConsultationId = $this->createConsultation($pet, ['weight' => 10]);
        $this->post('/consultas/'.$firstConsultationId.'/cerrar')->assertRedirect();
        $this->travel(1)->days();
        $this->createConsultation($pet, ['weight' => 12.5]);

        $this->getJson('/mascotas/'.$pet->id.'/peso')
            ->assertOk()
            ->assertJsonPath('points.0.weight', 10)
            ->assertJsonPath('points.0.variation', null)
            ->assertJsonPath('points.1.weight', 12.5)
            ->assertJsonPath('points.1.variation', 2.5)
            ->assertJsonPath('message', null);

        $latestDate = now()->toDateString();
        $this->getJson('/mascotas/'.$pet->id.'/peso?from='.$latestDate.'&to='.$latestDate)
            ->assertOk()
            ->assertJsonCount(1, 'points')
            ->assertJsonPath('points.0.weight', 12.5)
            ->assertJsonPath('message', 'No hay datos suficientes para mostrar la evolución');

        $singlePet = $this->makePet();
        $this->createConsultation($singlePet, ['weight' => 7.25]);
        $this->getJson('/mascotas/'.$singlePet->id.'/peso')
            ->assertOk()
            ->assertJsonPath('points.0.weight', 7.25)
            ->assertJsonPath('points.0.variation', null)
            ->assertJsonPath('message', 'No hay datos suficientes para mostrar la evolución');
    }

    public function test_closing_consultation_marks_waiting_appointment_as_attended(): void
    {
        $vet = $this->makeUser(Role::Veterinario);
        $pet = $this->makePet();
        $appointment = Appointment::factory()->for($pet)->for($vet, 'vet')->create(['status' => AppointmentStatus::EnEspera]);
        $this->actingAs($vet);
        $this->get('/mascotas/'.$pet->id.'/historia?appointment_id='.$appointment->id)
            ->assertInertia(fn (Assert $page) => $page
                ->where('appointment.id', $appointment->id)
                ->where('appointment.reason', $appointment->reason));
        $consultationId = $this->createConsultation($pet, ['appointment_id' => $appointment->id]);

        $this->post('/consultas/'.$consultationId.'/cerrar')->assertRedirect();

        $this->assertSame(AppointmentStatus::Atendida, $appointment->fresh()->status);
        $this->assertDatabaseHas('audit_logs', ['module' => 'historia_clinica', 'action' => 'consultation_closed']);

        $foreignPet = $this->makePet();
        $foreignAppointment = Appointment::factory()->for($foreignPet)->for($vet, 'vet')->create([
            'status' => AppointmentStatus::EnEspera,
            'scheduled_date' => now()->addDays(2)->toDateString(),
            'scheduled_time' => '10:00',
        ]);
        $foreignConsultationId = $this->createConsultation($pet);
        DB::table('consultations')->where('id', $foreignConsultationId)->update(['appointment_id' => $foreignAppointment->id]);
        $this->post('/consultas/'.$foreignConsultationId.'/cerrar')->assertRedirect();
        $this->assertSame(AppointmentStatus::EnEspera, $foreignAppointment->fresh()->status);
    }

    public function test_non_veterinarians_are_forbidden_from_every_clinical_route(): void
    {
        Storage::fake('local');
        $pet = $this->makePet();
        $vet = $this->makeUser(Role::Veterinario);
        $this->actingAs($vet);
        $consultationId = $this->createConsultation($pet);
        $this->post('/consultas/'.$consultationId.'/adjuntos', [
            'study_type' => 'otro', 'file' => UploadedFile::fake()->create('report.pdf', 10, 'application/pdf'),
        ])->assertRedirect();
        $attachmentId = DB::table('attachments')->value('id');
        $routes = [
            fn () => $this->get('/expediente'),
            fn () => $this->get('/mascotas/'.$pet->id.'/historia'),
            fn () => $this->get('/mascotas/'.$pet->id.'/peso'),
            fn () => $this->post('/mascotas/'.$pet->id.'/consultas', $this->consultationData()),
            fn () => $this->put('/consultas/'.$consultationId, $this->consultationData()),
            fn () => $this->post('/consultas/'.$consultationId.'/cerrar'),
            fn () => $this->post('/consultas/'.$consultationId.'/notas', ['type' => 'evolucion', 'body' => 'note']),
            fn () => $this->post('/mascotas/'.$pet->id.'/antecedentes', ['type' => 'alergia', 'description' => 'test']),
            fn () => $this->post('/consultas/'.$consultationId.'/adjuntos', ['study_type' => 'otro']),
            fn () => $this->get('/adjuntos/'.$attachmentId),
            fn () => $this->post('/adjuntos/'.$attachmentId.'/anular', ['reason' => 'test']),
        ];

        foreach ([Role::Administrador, Role::Recepcionista] as $role) {
            $this->actingAs($this->makeUser($role));
            foreach ($routes as $request) {
                $request()->assertForbidden();
            }
        }
    }

    private function makeUser(Role $role): User
    {
        return User::factory()->create(['role' => $role]);
    }

    private function makePet(array $attributes = []): Pet
    {
        return Pet::factory()->create($attributes);
    }

    private function createConsultation(Pet $pet, array $overrides = []): int
    {
        $overrides['appointment_id'] ??= $this->waitingAppointment($pet, auth()->user())->id;
        $this->post('/mascotas/'.$pet->id.'/consultas', $this->consultationData($overrides))->assertRedirect();

        return (int) DB::table('consultations')->latest('id')->value('id');
    }

    private function waitingAppointment(Pet $pet, User $vet): Appointment
    {
        static $minute = 0;
        $minute++;

        return Appointment::factory()->for($pet)->for($vet, 'vet')->create([
            'status' => AppointmentStatus::EnEspera,
            'scheduled_date' => now()->toDateString(),
            'scheduled_time' => sprintf('%02d:%02d', 8 + intdiv($minute, 60) % 10, $minute % 60),
            'arrived_at' => now(),
        ]);
    }

    private function consultationData(array $overrides = []): array
    {
        return [
            'appointment_id' => null,
            'reason' => 'Control',
            'anamnesis' => 'Sin novedades previas',
            'weight' => 8.5,
            'temperature' => 38.5,
            'heart_rate' => 80,
            'respiratory_rate' => 24,
            'physical_exam' => 'Examen general normal',
            'diagnosis' => 'Control sano',
            'diagnosis_type' => 'presuntivo',
            ...$overrides,
        ];
    }
}
