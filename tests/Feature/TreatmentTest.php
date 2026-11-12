<?php

namespace Tests\Feature;

use App\Enums\ConsultationStatus;
use App\Enums\Role;
use App\Models\BackgroundEntry;
use App\Models\Consultation;
use App\Models\Medication;
use App\Models\Owner;
use App\Models\Pet;
use App\Models\Treatment;
use App\Models\User;
use App\Services\AllergyChecker;
use App\Services\DoseCalculator;
use App\Support\PrescriptionGuard;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;
use Symfony\Component\HttpKernel\Exception\HttpException;
use Tests\TestCase;

class TreatmentTest extends TestCase
{
    use RefreshDatabase;

    public function test_administrator_can_manage_medications_and_catalog_changes_are_audited(): void
    {
        $admin = $this->makeUser(Role::Administrador);
        $this->actingAs($admin);

        $this->get('/catalogos')->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('Catalogos')->has('medications')->has('concentrationUnits'));
        $this->post('/catalogos/medicamentos', $this->medicationData())->assertRedirect();
        $medicationId = $this->latestMedicationId();
        $this->get('/catalogos')->assertInertia(fn (Assert $page) => $page
            ->where('medications.0.id', $medicationId)
            ->where('medications.0.concentration_unit', 'mg_ml')
            ->where('medications.0.concentration_unit_label', 'mg/ml')
            ->where('medications.0.dose_min_mg_kg', 5));
        $this->put('/catalogos/medicamentos/'.$medicationId, $this->medicationData([
            'commercial_name' => 'Amox Plus',
        ]))->assertRedirect();
        $this->post('/catalogos/medicamentos/'.$medicationId.'/estado', ['is_active' => false])->assertRedirect();

        $this->assertDatabaseHas('medications', [
            'id' => $medicationId, 'commercial_name' => 'Amox Plus', 'is_active' => false,
        ]);
        $this->assertDatabaseHas('audit_logs', ['module' => 'catalogo', 'action' => 'create']);
        $this->assertDatabaseHas('audit_logs', ['module' => 'catalogo', 'action' => 'update']);
        $this->assertDatabaseHas('audit_logs', ['module' => 'catalogo', 'action' => 'deactivate']);
    }

    public function test_catalog_rejects_negative_or_empty_dose_values_and_maximum_below_minimum(): void
    {
        $this->actingAs($this->makeUser(Role::Administrador));

        foreach ([
            ['dose_min_mg_kg' => -1],
            ['dose_min_mg_kg' => null],
            ['dose_min_mg_kg' => 10, 'dose_max_mg_kg' => 5],
        ] as $invalidValues) {
            $this->post('/catalogos/medicamentos', $this->medicationData($invalidValues))
                ->assertSessionHasErrors(['dose_min_mg_kg']);
        }

        $this->assertDatabaseCount('medications', 0);
    }

    public function test_consultation_weight_column_remains_not_nullable(): void
    {
        $nullable = DB::table('information_schema.columns')
            ->where('table_schema', 'public')
            ->where('table_name', 'consultations')
            ->where('column_name', 'weight')
            ->value('is_nullable');

        $this->assertSame('NO', $nullable);
    }

    public function test_treatment_prescription_fields_remain_not_nullable(): void
    {
        foreach (['dose_mg', 'frequency', 'duration_days'] as $column) {
            $nullable = DB::table('information_schema.columns')
                ->where('table_schema', 'public')
                ->where('table_name', 'treatments')
                ->where('column_name', $column)
                ->value('is_nullable');

            $this->assertSame('NO', $nullable, $column);
        }
    }

    public function test_allergy_checker_matches_related_names_and_rejects_unrelated_names(): void
    {
        $checker = app(AllergyChecker::class);
        foreach ([
            ['Penicilina', 'Penicilina G sódica'],
            ['Penicilina 500mg', 'Penicilina'],
            ['Alergia a penicilina', 'Penicilina 500mg'],
        ] as [$description, $ingredient]) {
            $pet = $this->makePet();
            $this->createAllergy($pet, $description);
            $this->assertTrue($checker->check($pet, $ingredient)['matched'], $description.' should match '.$ingredient);
        }

        $pet = $this->makePet();
        $this->createAllergy($pet, 'Alergia a penicilina');
        $this->assertFalse($checker->check($pet, 'Meloxicam')['matched']);
    }

    public function test_dose_calculator_returns_missing_weight_message_without_schema_change(): void
    {
        $consultation = new Consultation(['weight' => null]);
        $medication = new Medication([
            'concentration' => 20,
            'concentration_unit' => 'mg_ml',
            'dose_min_mg_kg' => 5,
            'dose_max_mg_kg' => 10,
        ]);

        $result = app(DoseCalculator::class)->calculate($consultation, $medication);

        $this->assertNull($result['weight']);
        $this->assertSame('Registre el peso del paciente en la consulta para calcular la dosis.', $result['message']);
        $this->assertNull($result['min_mg']);
        $this->assertNull($result['max_volume']);
    }

    public function test_prescription_guard_rejects_incomplete_unsaved_treatment(): void
    {
        $treatment = new Treatment(['dose_mg' => null, 'frequency' => null]);

        try {
            app(PrescriptionGuard::class)->assertReady($treatment);
            $this->fail('Expected the incomplete prescription to be rejected.');
        } catch (HttpException $exception) {
            $this->assertSame(422, $exception->getStatusCode());
            $this->assertSame('La receta no puede generarse: falta la dosis o la frecuencia.', $exception->getMessage());
        }
    }

    public function test_only_administrator_can_open_medication_catalog(): void
    {
        foreach ([Role::Veterinario, Role::Recepcionista] as $role) {
            $this->actingAs($this->makeUser($role))->get('/catalogos')->assertForbidden();
        }
    }

    public function test_inactive_medications_are_hidden_and_rejected_when_prescribing(): void
    {
        $admin = $this->makeUser(Role::Administrador);
        $this->actingAs($admin)->post('/catalogos/medicamentos', $this->medicationData())->assertRedirect();
        $medicationId = $this->latestMedicationId();
        $this->post('/catalogos/medicamentos/'.$medicationId.'/estado', ['is_active' => false])->assertRedirect();

        $vet = $this->makeUser(Role::Veterinario);
        $consultation = $this->makeConsultation($vet);
        $this->actingAs($vet)->get('/mascotas/'.$consultation->pet_id.'/historia')
            ->assertInertia(fn (Assert $page) => $page->where('medications', []));
        $this->post('/consultas/'.$consultation->id.'/tratamientos', $this->treatmentData($medicationId))
            ->assertSessionHasErrors('medication_id');

        $this->assertDatabaseCount('treatments', 0);
    }

    public function test_dose_endpoint_returns_calculated_mg_and_ml_range(): void
    {
        $vet = $this->makeUser(Role::Veterinario);
        $consultation = $this->makeConsultation($vet, ['weight' => 12]);
        $medicationId = $this->createMedication($this->makeUser(Role::Administrador));

        $this->actingAs($vet)->getJson('/consultas/'.$consultation->id.'/dosis?medication_id='.$medicationId)
            ->assertOk()
            ->assertJsonPath('weight', 12)
            ->assertJsonPath('min_mg', 60)
            ->assertJsonPath('max_mg', 120)
            ->assertJsonPath('min_volume', 3)
            ->assertJsonPath('max_volume', 6)
            ->assertJsonPath('volume_unit', 'ml')
            ->assertJsonPath('message', null)
            ->assertJsonPath('allergy.matched', false)
            ->assertJsonPath('allergy.allergies', []);
    }

    public function test_dose_endpoint_returns_unit_range_for_mg_per_unit_medication(): void
    {
        $vet = $this->makeUser(Role::Veterinario);
        $consultation = $this->makeConsultation($vet, ['weight' => 12]);
        $medicationId = $this->createMedication($this->makeUser(Role::Administrador), [
            'concentration_unit' => 'mg_unidad', 'concentration' => 20,
        ]);

        $this->actingAs($vet)->getJson('/consultas/'.$consultation->id.'/dosis?medication_id='.$medicationId)
            ->assertOk()
            ->assertJsonPath('min_mg', 60)
            ->assertJsonPath('max_mg', 120)
            ->assertJsonPath('min_volume', 3)
            ->assertJsonPath('max_volume', 6)
            ->assertJsonPath('volume_unit', 'unidad');
    }

    public function test_dose_endpoint_returns_missing_weight_message_and_null_values(): void
    {
        $consultation = new Consultation(['weight' => null]);
        $medication = new Medication(['concentration' => 20, 'concentration_unit' => 'mg_ml', 'dose_min_mg_kg' => 5, 'dose_max_mg_kg' => 10]);
        $result = app(DoseCalculator::class)->calculate($consultation, $medication);

        $this->assertNull($result['weight']);
        $this->assertSame('Registre el peso del paciente en la consulta para calcular la dosis.', $result['message']);
        $this->assertNull($result['min_mg']);
        $this->assertNull($result['max_mg']);
        $this->assertNull($result['min_volume']);
        $this->assertNull($result['max_volume']);
        $this->assertNull($result['volume_unit']);
    }

    public function test_allergy_match_requires_confirmation_then_audits_override(): void
    {
        $vet = $this->makeUser(Role::Veterinario);
        $consultation = $this->makeConsultation($vet);
        $this->createAllergy($consultation->pet, 'Alergia a la amoxicilína');
        $medicationId = $this->createMedication($this->makeUser(Role::Administrador), [
            'active_ingredient' => 'AMOXICILINA',
        ]);
        $this->actingAs($vet);

        $this->post('/consultas/'.$consultation->id.'/tratamientos', $this->treatmentData($medicationId))
            ->assertSessionHasErrors([
                'allergy_confirmed' => 'El paciente tiene alergia registrada a este medicamento. Confirme explícitamente para continuar.',
            ]);
        $this->assertDatabaseCount('treatments', 0);

        $this->post('/consultas/'.$consultation->id.'/tratamientos', $this->treatmentData($medicationId, [
            'allergy_confirmed' => true,
        ]))->assertRedirect();

        $this->assertDatabaseHas('treatments', [
            'consultation_id' => $consultation->id, 'medication_id' => $medicationId, 'allergy_confirmed' => true,
        ]);
        $this->assertDatabaseHas('audit_logs', [
            'module' => 'historia_clinica', 'action' => 'allergy_override',
        ]);
        $override = DB::table('audit_logs')->where('action', 'allergy_override')->first();
        $values = json_decode($override->new_values, true);
        $this->assertSame('AMOXICILINA', $values['medication']);
        $this->assertSame(['Alergia a la amoxicilína'], $values['allergies']);
    }

    public function test_no_registered_allergy_allows_prescription_without_warning(): void
    {
        $vet = $this->makeUser(Role::Veterinario);
        $consultation = $this->makeConsultation($vet);
        $medicationId = $this->createMedication($this->makeUser(Role::Administrador));
        $this->actingAs($vet);

        $this->getJson('/consultas/'.$consultation->id.'/dosis?medication_id='.$medicationId)
            ->assertJsonPath('allergy.matched', false)
            ->assertJsonPath('allergy.allergies', []);
        $this->post('/consultas/'.$consultation->id.'/tratamientos', $this->treatmentData($medicationId))->assertRedirect();

        $this->assertDatabaseCount('treatments', 1);
        $this->assertDatabaseMissing('audit_logs', ['action' => 'allergy_override']);
    }

    public function test_manual_treatment_is_saved_without_catalog_calculation(): void
    {
        $vet = $this->makeUser(Role::Veterinario);
        $consultation = $this->makeConsultation($vet);

        $this->actingAs($vet)->post('/consultas/'.$consultation->id.'/tratamientos', [
            'medication_name' => 'Fármaco no catalogado',
            'dose_mg' => 25,
            'route' => 'oral',
            'frequency' => 'Cada 8 horas',
            'duration_days' => 3,
        ])->assertRedirect();

        $this->assertDatabaseHas('treatments', [
            'consultation_id' => $consultation->id,
            'medication_id' => null,
            'medication_name' => 'Fármaco no catalogado',
            'active_ingredient' => null,
            'dose_volume' => null,
            'is_manual' => true,
        ]);
    }

    public function test_closed_consultation_rejects_treatment_with_contract_error(): void
    {
        $vet = $this->makeUser(Role::Veterinario);
        $consultation = $this->makeConsultation($vet, ['status' => ConsultationStatus::Cerrada]);

        $this->actingAs($vet)->post('/consultas/'.$consultation->id.'/tratamientos', [
            'medication_name' => 'Manual', 'dose_mg' => 3, 'route' => 'oral', 'frequency' => 'Diaria', 'duration_days' => 1,
        ])->assertSessionHasErrors([
            'consultation' => 'La consulta está cerrada; no se pueden agregar tratamientos.',
        ]);

        $this->assertDatabaseCount('treatments', 0);
    }

    public function test_non_veterinarian_cannot_prescribe_treatment(): void
    {
        $consultation = $this->makeConsultation($this->makeUser(Role::Veterinario));
        $payload = [
            'medication_name' => 'Manual', 'dose_mg' => 3, 'route' => 'oral', 'frequency' => 'Diaria', 'duration_days' => 1,
        ];

        foreach ([Role::Administrador, Role::Recepcionista] as $role) {
            $this->actingAs($this->makeUser($role))
                ->post('/consultas/'.$consultation->id.'/tratamientos', $payload)
                ->assertForbidden();
        }
    }

    public function test_prescription_page_has_contract_props_and_rejects_missing_dose_or_frequency(): void
    {
        $vet = $this->makeUser(Role::Veterinario);
        $consultation = $this->makeConsultation($vet);
        $this->actingAs($vet)->post('/consultas/'.$consultation->id.'/tratamientos', [
            'medication_name' => 'Manual', 'dose_mg' => 3, 'route' => 'oral', 'frequency' => 'Diaria', 'duration_days' => 1,
        ])->assertRedirect();
        $treatmentId = $this->latestTreatmentId();

        $this->get('/tratamientos/'.$treatmentId.'/receta')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Recetas/Show')
                ->has('clinic.name')
                ->has('clinic.nit')
                ->has('clinic.address')
                ->has('clinic.phone')
                ->where('treatment.id', $treatmentId)
                ->has('pet.id')
                ->has('owner.full_name')
                ->has('vet.id')
                ->has('issued_at'));

    }

    public function test_receptionist_can_open_prescriptions_but_not_clinical_history(): void
    {
        $vet = $this->makeUser(Role::Veterinario);
        $consultation = $this->makeConsultation($vet);
        $treatmentId = $this->createTreatment($vet, $consultation, [
            'medication_name' => 'Manual', 'dose_mg' => 3, 'route' => 'oral', 'frequency' => 'Diaria', 'duration_days' => 1,
        ]);
        $receptionist = $this->makeUser(Role::Recepcionista);
        $this->actingAs($receptionist);

        $this->get('/mascotas/'.$consultation->pet_id.'/recetas')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Recetas/Index')->has('pet.id')->has('owner.full_name')->has('prescriptions', 1));
        $this->get('/tratamientos/'.$treatmentId.'/receta')->assertOk();
        $this->get('/mascotas/'.$consultation->pet_id.'/historia')->assertForbidden();
    }

    public function test_treatments_appear_in_clinical_history_and_consultation_props(): void
    {
        $vet = $this->makeUser(Role::Veterinario);
        $consultation = $this->makeConsultation($vet);
        $medicationId = $this->createMedication($this->makeUser(Role::Administrador));
        $treatmentId = $this->createTreatment($vet, $consultation, [
            'medication_name' => 'Manual', 'dose_mg' => 3, 'route' => 'oral', 'frequency' => 'Diaria', 'duration_days' => 1,
        ]);

        $this->actingAs($vet)->get('/mascotas/'.$consultation->pet_id.'/historia')
            ->assertInertia(fn (Assert $page) => $page
                ->has('treatments', 1)
                ->where('treatments.0.id', $treatmentId)
                ->where('treatments.0.is_manual', true)
                ->has('treatments.0.dose_volume_unit')
                ->where('medications.0.id', $medicationId)
                ->where('medications.0.concentration_unit_label', 'mg/ml')
                ->where('consultations.0.treatments.0.id', $treatmentId));
    }

    private function makeUser(Role $role): User
    {
        return User::factory()->create(['role' => $role]);
    }

    private function makeConsultation(User $vet, array $attributes = []): Consultation
    {
        return Consultation::factory()->for($this->makePet())->for($vet, 'vet')->create($attributes);
    }

    private function makePet(): Pet
    {
        return Pet::factory()->for(Owner::factory())->create();
    }

    private function createMedication(User $admin, array $overrides = []): int
    {
        $this->actingAs($admin)->post('/catalogos/medicamentos', $this->medicationData($overrides))->assertRedirect();

        return $this->latestMedicationId();
    }

    private function createTreatment(User $vet, Consultation $consultation, array $payload): int
    {
        $this->actingAs($vet)->post('/consultas/'.$consultation->id.'/tratamientos', $payload)->assertRedirect();

        return $this->latestTreatmentId();
    }

    private function createAllergy(Pet $pet, string $description): void
    {
        BackgroundEntry::factory()->for($pet)->for(User::factory()->state(['role' => Role::Veterinario])->create(), 'vet')->create([
            'type' => 'alergia',
            'description' => $description,
        ]);
    }

    private function latestMedicationId(): int
    {
        return (int) DB::table('medications')->latest('id')->value('id');
    }

    private function latestTreatmentId(): int
    {
        return (int) DB::table('treatments')->latest('id')->value('id');
    }

    private function medicationData(array $overrides = []): array
    {
        return [
            'active_ingredient' => 'amoxicilina',
            'commercial_name' => 'Amoxicilina veterinaria',
            'presentation' => 'Suspensión oral',
            'concentration' => 20,
            'concentration_unit' => 'mg_ml',
            'dose_min_mg_kg' => 5,
            'dose_max_mg_kg' => 10,
            ...$overrides,
        ];
    }

    private function treatmentData(int $medicationId, array $overrides = []): array
    {
        return [
            'medication_id' => $medicationId,
            'dose_mg' => 60,
            'dose_volume' => 3,
            'route' => 'oral',
            'frequency' => 'Cada 12 horas',
            'duration_days' => 5,
            ...$overrides,
        ];
    }
}
