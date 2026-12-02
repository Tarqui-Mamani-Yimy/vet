<?php

namespace Tests\Feature;

use App\Enums\PetStatus;
use App\Enums\Role;
use App\Enums\Species;
use App\Mail\VaccineReminderMail;
use App\Models\Consultation;
use App\Models\Owner;
use App\Models\Pet;
use App\Models\User;
use App\Models\VaccineApplication;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class VaccinationTest extends TestCase
{
    use RefreshDatabase;

    public function test_administrator_can_manage_vaccine_catalog_and_validation_rejects_invalid_values(): void
    {
        $admin = $this->makeUser(Role::Administrador);
        $this->actingAs($admin)->get('/catalogos')->assertOk()
            ->assertInertia(fn (Assert $page) => $page->has('vaccines')->has('productTypes')->has('species'));

        foreach ([
            ['doses_count' => -1],
            ['doses_count' => null],
            ['interval_days' => -1],
        ] as $invalid) {
            $this->post('/catalogos/vacunas', $this->vaccineData($invalid))->assertSessionHasErrors();
        }

        $this->post('/catalogos/vacunas', $this->vaccineData())->assertRedirect();
        $vaccineId = $this->latestVaccineId();
        $this->get('/catalogos')->assertInertia(fn (Assert $page) => $page
            ->where('vaccines.0.id', $vaccineId)
            ->where('vaccines.0.product_type_label', 'Vacuna')
            ->where('vaccines.0.species_labels.0', 'Canino'));
        $this->put('/catalogos/vacunas/'.$vaccineId, $this->vaccineData(['laboratory' => 'Laboratorio B']))
            ->assertRedirect();
        $this->post('/catalogos/vacunas/'.$vaccineId.'/estado', ['is_active' => false])->assertRedirect();

        $this->assertDatabaseHas('vaccines', ['id' => $vaccineId, 'laboratory' => 'Laboratorio B', 'is_active' => false]);
        $this->assertDatabaseHas('audit_logs', ['module' => 'catalogo', 'action' => 'create']);
        $this->assertDatabaseHas('audit_logs', ['module' => 'catalogo', 'action' => 'update']);
        $this->assertDatabaseHas('audit_logs', ['module' => 'catalogo', 'action' => 'status']);
    }

    public function test_only_administrator_can_manage_vaccine_catalog(): void
    {
        $vaccineId = $this->createVaccine($this->makeUser(Role::Administrador));
        foreach ([Role::Veterinario, Role::Recepcionista] as $role) {
            $this->actingAs($this->makeUser($role))->get('/catalogos')->assertForbidden();
            $this->post('/catalogos/vacunas', $this->vaccineData())->assertForbidden();
            $this->put('/catalogos/vacunas/'.$vaccineId, $this->vaccineData())->assertForbidden();
            $this->post('/catalogos/vacunas/'.$vaccineId.'/estado', ['is_active' => false])->assertForbidden();
        }
    }

    public function test_inactive_and_species_incompatible_vaccines_are_hidden_and_rejected(): void
    {
        $admin = $this->makeUser(Role::Administrador);
        $inactiveId = $this->createVaccine($admin);
        $this->post('/catalogos/vacunas/'.$inactiveId.'/estado', ['is_active' => false])->assertRedirect();
        $incompatibleId = $this->createVaccine($admin, ['species' => ['felino']]);
        $compatibleId = $this->createVaccine($admin, ['name' => 'Polivalente canina']);
        $vet = $this->makeUser(Role::Veterinario);
        $pet = $this->makePet(Species::Canino);
        $consultation = $this->makeConsultation($vet, $pet);

        $this->actingAs($vet)->get('/mascotas/'.$pet->id.'/historia')->assertInertia(fn (Assert $page) => $page
            ->has('vaccines', 1)->where('vaccines.0.id', $compatibleId)
            ->has('vaccinations', 0)->has('vaccineAlerts', 0)->has('vaccinationCardUrl'));
        $this->post('/mascotas/'.$pet->id.'/vacunas', $this->applicationData($inactiveId))
            ->assertSessionHasErrors('vaccine_id');
        $this->post('/mascotas/'.$pet->id.'/vacunas', $this->applicationData($incompatibleId, ['consultation_id' => $consultation->id]))
            ->assertSessionHasErrors(['vaccine_id' => 'La vacuna no es compatible con la especie del paciente.']);

        $this->assertDatabaseCount('vaccine_applications', 0);
    }

    public function test_dead_or_baja_pet_cannot_receive_vaccinations(): void
    {
        $admin = $this->makeUser(Role::Administrador);
        $vaccineId = $this->createVaccine($admin);
        $vet = $this->makeUser(Role::Veterinario);

        foreach ([PetStatus::Fallecido, PetStatus::Baja] as $status) {
            $pet = $this->makePet(Species::Canino, ['status' => $status]);
            $this->actingAs($vet)->post('/mascotas/'.$pet->id.'/vacunas', $this->applicationData($vaccineId))
                ->assertSessionHasErrors(['pet_id' => 'El paciente está registrado como fallecido o dado de baja y no puede recibir nuevas vacunas.']);
        }

        $this->assertDatabaseCount('vaccine_applications', 0);
    }

    public function test_non_veterinarian_cannot_apply_vaccine(): void
    {
        $pet = $this->makePet();
        $vaccineId = $this->createVaccine($this->makeUser(Role::Administrador));

        foreach ([Role::Administrador, Role::Recepcionista] as $role) {
            $this->actingAs($this->makeUser($role))->post('/mascotas/'.$pet->id.'/vacunas', $this->applicationData($vaccineId))
                ->assertForbidden();
        }
    }

    public function test_next_dose_is_applied_date_plus_interval_and_manual_override_is_saved(): void
    {
        $vaccineId = $this->createVaccine($this->makeUser(Role::Administrador), ['doses_count' => 3, 'interval_days' => 28]);
        $pet = $this->makePet();
        $vet = $this->makeUser(Role::Veterinario);

        $this->actingAs($vet)->getJson('/mascotas/'.$pet->id.'/vacunas/proxima-dosis?vaccine_id='.$vaccineId.'&applied_at=2026-01-10')
            ->assertOk()->assertJsonPath('dose_number', 1)->assertJsonPath('next_dose_date', '2026-02-07')
            ->assertJsonPath('scheme_complete', false)->assertJsonPath('requires_manual_date', false);
        $this->post('/mascotas/'.$pet->id.'/vacunas', $this->applicationData($vaccineId, [
            'applied_at' => '2026-01-10', 'next_dose_date' => '2026-02-10',
        ]))->assertRedirect();

        $this->assertDatabaseHas('vaccine_applications', [
            'pet_id' => $pet->id, 'vaccine_id' => $vaccineId, 'dose_number' => 1, 'next_dose_date' => '2026-02-10',
        ]);
        $this->getJson('/mascotas/'.$pet->id.'/vacunas/proxima-dosis?vaccine_id='.$vaccineId.'&applied_at=2026-02-10')
            ->assertJsonPath('dose_number', 2)
            ->assertJsonPath('next_dose_date', '2026-03-10');
    }

    public function test_last_non_booster_dose_completes_scheme_but_booster_keeps_next_date(): void
    {
        $admin = $this->makeUser(Role::Administrador);
        $vet = $this->makeUser(Role::Veterinario);
        $pet = $this->makePet();
        $completeId = $this->createVaccine($admin, ['doses_count' => 1, 'requires_booster' => false]);
        $boosterId = $this->createVaccine($admin, ['name' => 'Rabia anual', 'doses_count' => 1, 'interval_days' => 365, 'requires_booster' => true]);

        $this->actingAs($vet)->getJson('/mascotas/'.$pet->id.'/vacunas/proxima-dosis?vaccine_id='.$completeId.'&applied_at=2026-01-10')
            ->assertJsonPath('dose_number', 1)->assertJsonPath('scheme_complete', true)->assertJsonPath('next_dose_date', null);
        $this->getJson('/mascotas/'.$pet->id.'/vacunas/proxima-dosis?vaccine_id='.$boosterId.'&applied_at=2026-01-10')
            ->assertJsonPath('dose_number', 1)->assertJsonPath('scheme_complete', false)->assertJsonPath('next_dose_date', '2027-01-10');
    }

    public function test_missing_interval_requires_manual_date_and_audits_when_missing(): void
    {
        $vaccineId = $this->createVaccine($this->makeUser(Role::Administrador), ['interval_days' => null]);
        $pet = $this->makePet();
        $vet = $this->makeUser(Role::Veterinario);

        $this->actingAs($vet)->getJson('/mascotas/'.$pet->id.'/vacunas/proxima-dosis?vaccine_id='.$vaccineId.'&applied_at=2026-01-10')
            ->assertOk()->assertJsonPath('requires_manual_date', true)
            ->assertJsonPath('message', 'La vacuna no tiene intervalo registrado. Ingrese la fecha de la próxima dosis manualmente.');
        $this->post('/mascotas/'.$pet->id.'/vacunas', $this->applicationData($vaccineId))
            ->assertSessionHasErrors(['next_dose_date' => 'Ingrese la fecha de la próxima dosis.']);

        $this->assertDatabaseHas('audit_logs', ['module' => 'historia_clinica', 'action' => 'vaccine_interval_missing']);
        $this->post('/mascotas/'.$pet->id.'/vacunas', $this->applicationData($vaccineId, ['next_dose_date' => '2026-02-10']))
            ->assertRedirect();
        $this->assertDatabaseHas('audit_logs', ['module' => 'historia_clinica', 'action' => 'vaccination_applied']);
    }

    public function test_alerts_use_latest_application_and_exclude_dead_or_baja_pets(): void
    {
        $admin = $this->makeUser(Role::Administrador);
        $vaccineId = $this->createVaccine($admin, ['doses_count' => 1, 'requires_booster' => true]);
        $vet = $this->makeUser(Role::Veterinario);
        $overdue = $this->makePet(Species::Canino);
        $soon = $this->makePet(Species::Canino);
        $expired = $this->makePet(Species::Canino);
        $dead = $this->makePet(Species::Canino, ['status' => PetStatus::Fallecido]);
        $this->travelTo('2026-01-15 12:00:00');

        $this->createApplicationRow($overdue, $vaccineId, $vet, ['applied_at' => '2025-12-01', 'next_dose_date' => '2025-12-31']);
        $this->createApplicationRow($overdue, $vaccineId, $vet, ['applied_at' => '2026-01-01', 'next_dose_date' => '2026-03-01']);
        $this->createApplicationRow($soon, $vaccineId, $vet, ['applied_at' => '2026-01-01', 'next_dose_date' => '2026-01-25']);
        $this->createApplicationRow($expired, $vaccineId, $vet, ['applied_at' => '2026-01-01', 'next_dose_date' => '2026-01-14']);
        $this->createApplicationRow($dead, $vaccineId, $vet, ['applied_at' => '2026-01-01', 'next_dose_date' => now()->subDay()->toDateString()]);

        $this->actingAs($vet)->get('/mascotas/'.$overdue->id.'/historia')->assertInertia(fn (Assert $page) => $page
            ->has('vaccineAlerts', 0));
        $this->get('/vacunas/pendientes?from=2026-01-01&to=2026-02-15')
            ->assertInertia(fn (Assert $page) => $page->component('Vacunas/Pendientes')->has('items', 2)
                ->where('items.0.pet.id', $expired->id)->where('items.0.status', 'vencida')->where('items.0.days', -1)
                ->where('items.1.pet.id', $soon->id)->where('items.1.status', 'proxima')->where('items.1.days', 10));
    }

    public function test_pending_list_filters_by_range_and_species_and_has_empty_message(): void
    {
        $vet = $this->makeUser(Role::Veterinario);
        $vaccineId = $this->createVaccine($this->makeUser(Role::Administrador), ['doses_count' => 1, 'requires_booster' => true]);
        $dog = $this->makePet(Species::Canino);
        $cat = $this->makePet(Species::Felino);
        $this->createApplicationRow($dog, $vaccineId, $vet, ['next_dose_date' => now()->addDays(5)->toDateString()]);
        $this->createApplicationRow($cat, $vaccineId, $vet, ['next_dose_date' => now()->addDays(7)->toDateString()]);

        $this->actingAs($this->makeUser(Role::Recepcionista))->get('/vacunas/pendientes?from='.now()->toDateString().'&to='.now()->addDays(6)->toDateString().'&species=canino')
            ->assertInertia(fn (Assert $page) => $page->has('items', 1)->where('items.0.pet.id', $dog->id)
                ->where('filters.species', 'canino'));
        $this->get('/vacunas/pendientes?from=2030-01-01&to=2030-01-31')
            ->assertInertia(fn (Assert $page) => $page->has('items', 0)
                ->where('message', 'No existen vacunas pendientes en el periodo seleccionado'));
    }

    public function test_card_certificate_props_empty_message_and_receptionist_access(): void
    {
        $admin = $this->makeUser(Role::Administrador);
        $pet = $this->makePet();
        $receptionist = $this->makeUser(Role::Recepcionista);
        $this->actingAs($receptionist)->get('/mascotas/'.$pet->id.'/carnet-vacunas')
            ->assertOk()->assertInertia(fn (Assert $page) => $page->component('Vacunas/Carnet')
            ->has('clinic.name')->has('pet.species_label')->has('owner.full_name')->has('applications', 0)
            ->where('message', 'El paciente no registra vacunas aplicadas'));

        $vaccineId = $this->createVaccine($admin);
        $vet = $this->makeUser(Role::Veterinario);
        $applicationId = $this->createApplicationRow($pet, $vaccineId, $vet);
        $this->actingAs($receptionist)->get('/vacunas/'.$applicationId.'/certificado')->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Vacunas/Certificado')
                ->has('clinic.name')->where('application.id', $applicationId)->has('pet.id')->has('owner.full_name')
                ->has('issued_at'));
        $this->get('/mascotas/'.$pet->id.'/carnet-vacunas')->assertInertia(fn (Assert $page) => $page->has('applications', 1));
    }

    public function test_receptionist_emails_a_vaccine_reminder_for_every_due_vaccine_of_the_pet(): void
    {
        Mail::fake();
        $admin = $this->makeUser(Role::Administrador);
        $rabies = $this->createVaccine($admin, ['doses_count' => 1, 'requires_booster' => true]);
        $parvo = $this->createVaccine($admin, ['name' => 'Parvovirus', 'doses_count' => 1, 'requires_booster' => true]);
        $vet = $this->makeUser(Role::Veterinario);
        $pet = $this->makePet();
        $overdueId = $this->createApplicationRow($pet, $rabies, $vet, ['next_dose_date' => now()->subDays(3)->toDateString()]);
        $upcomingId = $this->createApplicationRow($pet, $parvo, $vet, ['next_dose_date' => now()->addDays(10)->toDateString()]);
        $receptionist = $this->makeUser(Role::Recepcionista);

        $this->actingAs($receptionist)->from('/vacunas/pendientes')
            ->post('/mascotas/'.$pet->id.'/vacunas/recordatorio')
            ->assertRedirect('/vacunas/pendientes')
            ->assertSessionHas('success', 'Se envió el recordatorio de vacunas a '.$pet->owner->email.'.');

        Mail::assertQueued(VaccineReminderMail::class, fn (VaccineReminderMail $mail): bool => $mail->hasTo($pet->owner->email)
            && $mail->pet->is($pet)
            && $mail->applications->modelKeys() == [$overdueId, $upcomingId]);
        $this->assertNotNull(VaccineApplication::query()->findOrFail($overdueId)->reminder_sent_at);
        $this->assertNotNull(VaccineApplication::query()->findOrFail($upcomingId)->reminder_sent_at);
        $this->assertDatabaseHas('audit_logs', ['user_id' => $receptionist->id, 'action' => 'vaccine_reminder_emailed']);
        $this->get('/vacunas/pendientes')->assertInertia(fn (Assert $page) => $page
            ->whereNot('items.0.reminder_sent_at', null)->whereNot('items.1.reminder_sent_at', null));
    }

    public function test_vaccine_reminder_is_refused_without_due_vaccines_and_for_veterinarians(): void
    {
        Mail::fake();
        $pet = $this->makePet();

        $this->actingAs($this->makeUser(Role::Recepcionista))->from('/vacunas/pendientes')
            ->post('/mascotas/'.$pet->id.'/vacunas/recordatorio')
            ->assertRedirect('/vacunas/pendientes')
            ->assertSessionHas('error', 'El paciente no tiene vacunas pendientes.');
        $this->actingAs($this->makeUser(Role::Veterinario))
            ->post('/mascotas/'.$pet->id.'/vacunas/recordatorio')->assertForbidden();

        Mail::assertNothingQueued();
    }

    private function makeUser(Role $role): User
    {
        return User::factory()->create(['role' => $role]);
    }

    private function makePet(Species $species = Species::Canino, array $overrides = []): Pet
    {
        return Pet::factory()->for(Owner::factory())->create(['species' => $species, ...$overrides]);
    }

    private function makeConsultation(User $vet, Pet $pet): Consultation
    {
        return Consultation::factory()->for($pet)->for($vet, 'vet')->create();
    }

    private function createVaccine(User $admin, array $overrides = []): int
    {
        $this->actingAs($admin)->post('/catalogos/vacunas', $this->vaccineData($overrides))->assertRedirect();

        return $this->latestVaccineId();
    }

    private function createApplicationRow(Pet $pet, int $vaccineId, User $vet, array $overrides = []): int
    {
        return (int) DB::table('vaccine_applications')->insertGetId([
            'pet_id' => $pet->id,
            'vaccine_id' => $vaccineId,
            'consultation_id' => null,
            'vet_id' => $vet->id,
            'lot_number' => 'LOT-001',
            'applied_at' => '2026-01-01',
            'dose_number' => 1,
            'next_dose_date' => '2026-02-01',
            'scheme_complete' => false,
            'notes' => null,
            'created_at' => now(),
            'updated_at' => now(),
            ...$overrides,
        ]);
    }

    private function latestVaccineId(): int
    {
        return (int) DB::table('vaccines')->latest('id')->value('id');
    }

    private function vaccineData(array $overrides = []): array
    {
        return [
            'name' => 'Rabia',
            'laboratory' => 'Laboratorio A',
            'product_type' => 'vacuna',
            'species' => ['canino'],
            'doses_count' => 2,
            'interval_days' => 28,
            'requires_booster' => false,
            ...$overrides,
        ];
    }

    private function applicationData(int $vaccineId, array $overrides = []): array
    {
        return [
            'vaccine_id' => $vaccineId,
            'lot_number' => 'LOT-001',
            'applied_at' => '2026-01-10',
            ...$overrides,
        ];
    }
}
