<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Models\Appointment;
use App\Models\MedicalRecord;
use App\Models\Owner;
use App\Models\Pet;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Artisan;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PatientAgendaTest extends TestCase
{
    use RefreshDatabase;

    public function test_duplicate_ci_rejects_owner_and_shares_existing_owner_id(): void
    {
        $owner = Owner::factory()->create(['ci' => '1234567']);

        $this->actingAs($this->makeUser(Role::Recepcionista))
            ->post('/propietarios', $this->ownerData(['ci' => '1234567']))
            ->assertSessionHasErrors(['ci' => 'El CI ya pertenece a otro propietario.'])
            ->assertSessionHas('existing_owner_id', $owner->id);

        $this->actingAs($this->makeUser(Role::Veterinario))
            ->get('/directorio')
            ->assertInertia(fn (Assert $page) => $page->where('flash.existing_owner_id', $owner->id));
    }

    public function test_pet_creation_requires_an_existing_owner(): void
    {
        $this->actingAs($this->makeUser(Role::Recepcionista))
            ->post('/propietarios/999999/mascotas', $this->petData())
            ->assertNotFound();
    }

    public function test_creating_a_pet_creates_one_empty_medical_record(): void
    {
        $owner = Owner::factory()->create();

        $this->actingAs($this->makeUser(Role::Recepcionista))
            ->post("/propietarios/{$owner->id}/mascotas", $this->petData())
            ->assertRedirect();

        $pet = Pet::query()->firstOrFail();
        $this->assertNotNull($pet->owner_id);
        $this->assertSame(1, MedicalRecord::query()->where('pet_id', $pet->id)->count());
        $this->assertNull($pet->medicalRecord->notes);
    }

    public function test_transferring_a_pet_preserves_its_medical_record(): void
    {
        $oldOwner = Owner::factory()->create();
        $newOwner = Owner::factory()->create();
        $pet = Pet::factory()->for($oldOwner)->create();
        $record = MedicalRecord::factory()->for($pet)->create(['notes' => 'Existing clinical history']);

        $this->actingAs($this->makeUser(Role::Recepcionista))
            ->post("/mascotas/{$pet->id}/transferir", ['owner_id' => $newOwner->id])
            ->assertRedirect();

        $this->assertSame($newOwner->id, $pet->fresh()->owner_id);
        $this->assertSame($record->id, $pet->fresh()->medicalRecord->id);
        $this->assertSame('Existing clinical history', $pet->fresh()->medicalRecord->notes);
    }

    public function test_search_finds_ci_owner_name_phone_and_pet_name(): void
    {
        $owner = Owner::factory()->create([
            'ci' => '9876543', 'first_name' => 'María', 'last_name' => 'Rojas', 'phone' => '70123456',
        ]);
        $pet = Pet::factory()->for($owner)->create(['name' => 'Luna']);
        $this->actingAs($this->makeUser(Role::Veterinario));

        foreach (['9876', 'María', '7012'] as $query) {
            $this->getJson('/buscar?q='.urlencode($query))
                ->assertOk()
                ->assertJsonPath('owners.0.id', $owner->id);
        }

        $this->getJson('/buscar?q=Luna')
            ->assertOk()
            ->assertJsonPath('pets.0.id', $pet->id)
            ->assertJsonPath('pets.0.owner.id', $owner->id)
            ->assertJsonPath('pets.0.owner.full_name', 'María Rojas');
    }

    public function test_appointment_conflict_is_rejected_and_available_slots_are_returned(): void
    {
        $vet = $this->makeUser(Role::Veterinario);
        $owner = Owner::factory()->create();
        $firstPet = Pet::factory()->for($owner)->create();
        $secondPet = Pet::factory()->for($owner)->create();
        $date = now()->addDay()->toDateString();
        $this->actingAs($this->makeUser(Role::Recepcionista));
        $payload = ['vet_id' => $vet->id, 'date' => $date, 'time' => '08:00', 'reason' => 'Control'];

        $this->post('/citas', ['pet_id' => $firstPet->id, ...$payload])->assertRedirect();
        $this->post('/citas', ['pet_id' => $secondPet->id, ...$payload])
            ->assertSessionHasErrors(['time' => 'El veterinario ya tiene una cita en ese horario.']);

        $slotsResponse = $this->getJson("/citas/horarios-disponibles?vet_id={$vet->id}&date={$date}")
            ->assertOk();
        $this->assertNotContains('08:00', $slotsResponse->json('slots'));
        $this->assertContains('08:30', $slotsResponse->json('slots'));
    }

    public function test_only_programmed_appointments_can_be_rescheduled(): void
    {
        $this->actingAs($this->makeUser(Role::Recepcionista));
        $vet = $this->makeUser(Role::Veterinario);
        foreach (['cancelada', 'en_espera', 'atendida'] as $status) {
            $appointment = $this->makeAppointment(['vet_id' => $vet->id]);
            $appointment->update(['status' => $status]);

            $this->put("/citas/{$appointment->id}", [
                'vet_id' => $vet->id,
                'date' => now()->addDays(2)->toDateString(),
                'time' => '15:00',
            ])->assertSessionHasErrors(['time' => 'Solo se pueden reprogramar citas programadas.']);
        }
    }

    public function test_arrival_and_cancellation_require_programmed_appointments_for_today(): void
    {
        Carbon::setTestNow('2026-11-08 10:15:00');
        try {
            $this->actingAs($this->makeUser(Role::Recepcionista));
            $past = $this->makeAppointment(['scheduled_date' => now()->subDay()->toDateString()]);
            $future = $this->makeAppointment(['scheduled_date' => now()->addDay()->toDateString()]);
            $waiting = $this->makeAppointment(['scheduled_date' => now()->toDateString()]);
            $waiting->update(['status' => 'en_espera']);

            foreach ([$past, $future] as $appointment) {
                $this->post("/citas/{$appointment->id}/llegada", [])->assertSessionHasErrors([
                    'appointment' => 'Solo se puede registrar la llegada de citas programadas para hoy.',
                ]);
            }
            $this->post("/citas/{$waiting->id}/llegada", [])->assertSessionHasErrors([
                'appointment' => 'Solo se puede registrar la llegada de citas programadas para hoy.',
            ]);
            $this->post("/citas/{$waiting->id}/cancelar", ['reason' => 'No corresponde'])
                ->assertSessionHasErrors(['appointment' => 'Solo se pueden cancelar citas programadas.']);
        } finally {
            Carbon::setTestNow();
        }
    }

    public function test_today_follows_bolivian_time_after_eight_pm(): void
    {
        $this->travelTo(Carbon::parse('2026-06-11 01:00:00', 'UTC'));

        $this->assertSame('2026-06-10', today()->toDateString());
    }

    public function test_appointments_compare_their_local_time_with_bolivian_now(): void
    {
        $this->travelTo(Carbon::parse('2026-06-10 21:00:00', 'UTC'));
        $vet = $this->makeUser(Role::Veterinario);
        $pet = Pet::factory()->for(Owner::factory())->create();
        $this->actingAs($this->makeUser(Role::Recepcionista));

        $this->post('/citas', ['pet_id' => $pet->id, 'vet_id' => $vet->id, 'date' => '2026-06-10', 'time' => '17:30', 'reason' => 'Última del día'])
            ->assertSessionHasNoErrors()->assertRedirect();
        $this->post('/citas', ['pet_id' => $pet->id, 'vet_id' => $vet->id, 'date' => '2026-06-10', 'time' => '16:30', 'reason' => 'Ya pasó'])
            ->assertSessionHasErrors('time');
    }

    public function test_past_appointment_times_are_rejected_and_today_slots_exclude_past_times(): void
    {
        Carbon::setTestNow('2026-11-08 10:15:00');
        try {
            $vet = $this->makeUser(Role::Veterinario);
            $owner = Owner::factory()->create();
            $pet = Pet::factory()->for($owner)->create();
            $this->actingAs($this->makeUser(Role::Recepcionista));
            $pastDate = now()->subDay()->toDateString();

            $this->post('/citas', [
                'pet_id' => $pet->id, 'vet_id' => $vet->id, 'date' => $pastDate,
                'time' => '09:00', 'reason' => 'Consulta',
            ])->assertSessionHasErrors(['time' => 'No se puede agendar en un horario pasado.']);

            $appointment = $this->makeAppointment(['vet_id' => $vet->id]);
            $this->put("/citas/{$appointment->id}", [
                'vet_id' => $vet->id, 'date' => now()->toDateString(), 'time' => '10:00',
            ])->assertSessionHasErrors(['time' => 'No se puede agendar en un horario pasado.']);

            $slots = $this->getJson('/citas/horarios-disponibles?vet_id='.$vet->id.'&date='.now()->toDateString())
                ->assertOk()->json('slots');
            $this->assertNotContains('10:00', $slots);
            $this->assertNotContains('10:15', $slots);
            $this->assertContains('10:30', $slots);
        } finally {
            Carbon::setTestNow();
        }
    }

    public function test_search_treats_like_wildcards_and_escape_characters_literally(): void
    {
        $matchingOwner = Owner::factory()->create(['ci' => 'A_100%\\B']);
        Owner::factory()->create(['ci' => 'AB100XB']);
        Owner::factory()->create(['ci' => 'ZZ100XZZ']);
        $this->actingAs($this->makeUser(Role::Veterinario));

        $this->getJson('/buscar?q='.urlencode('A_'))
            ->assertOk()->assertJsonCount(1, 'owners')->assertJsonPath('owners.0.id', $matchingOwner->id);
        $this->getJson('/buscar?q='.urlencode('100%'))
            ->assertOk()->assertJsonCount(1, 'owners')->assertJsonPath('owners.0.id', $matchingOwner->id);
        $this->getJson('/buscar?q='.urlencode('\\B'))
            ->assertOk()->assertJsonCount(1, 'owners')->assertJsonPath('owners.0.id', $matchingOwner->id);
    }

    public function test_database_guard_rejects_concurrent_duplicate_vet_slots(): void
    {
        $vet = $this->makeUser(Role::Veterinario);
        $owner = Owner::factory()->create();
        $pet = Pet::factory()->for($owner)->create();
        $attributes = [
            'pet_id' => $pet->id,
            'vet_id' => $vet->id,
            'scheduled_date' => now()->addDay()->toDateString(),
            'scheduled_time' => '08:00',
            'reason' => 'Control',
            'status' => 'programada',
        ];
        Appointment::query()->create($attributes);

        $this->expectException(QueryException::class);
        Appointment::query()->create($attributes);
    }

    public function test_queue_lists_only_todays_waiting_patients_with_their_arrival_timestamp(): void
    {
        $this->travelTo('2026-06-10 10:00:00');
        $today = $this->makeAppointment(['scheduled_date' => '2026-06-10', 'status' => 'en_espera', 'arrived_at' => '2026-06-10 09:40:00']);
        $this->makeAppointment(['scheduled_date' => '2026-06-09', 'status' => 'en_espera', 'arrived_at' => '2026-06-09 16:00:00']);

        $this->actingAs($this->makeUser(Role::Recepcionista))->get('/cola')->assertInertia(fn (Assert $page) => $page
            ->has('queue', 1)
            ->where('queue.0.id', $today->id)
            ->where('queue.0.arrived_at', Carbon::parse('2026-06-10 09:40:00')->toIso8601String())
            ->where('canAddToQueue', true)
        );
        $this->actingAs($this->makeUser(Role::Veterinario))->get('/cola')->assertInertia(fn (Assert $page) => $page->where('canAddToQueue', false));
    }

    public function test_cancelling_an_appointment_requires_a_reason(): void
    {
        $appointment = $this->makeAppointment();

        $this->actingAs($this->makeUser(Role::Recepcionista))
            ->post("/citas/{$appointment->id}/cancelar", [])
            ->assertSessionHasErrors('reason');
    }

    public function test_arrival_marks_appointment_en_espera_and_queue_is_ordered_by_arrival(): void
    {
        Carbon::setTestNow('2026-11-08 08:00:00');
        try {
            $vet = $this->makeUser(Role::Veterinario);
            $olderArrival = $this->makeAppointment(['vet_id' => $vet->id, 'scheduled_date' => today()->toDateString()]);
            $newerArrival = $this->makeAppointment(['vet_id' => $vet->id, 'scheduled_date' => today()->toDateString()]);
            $this->actingAs($this->makeUser(Role::Recepcionista));

            $this->post("/citas/{$newerArrival->id}/llegada", [])->assertRedirect();
            $this->travel(1)->minute();
            $this->post("/citas/{$olderArrival->id}/llegada", [])->assertRedirect();

            $this->assertSame('en_espera', $newerArrival->fresh()->status->value);
            $this->get("/cola?vet_id={$vet->id}")->assertInertia(fn (Assert $page) => $page
                ->component('Cola')
                ->where('queue.0.id', $newerArrival->id)
                ->where('queue.0.position', 1)
                ->where('queue.1.id', $olderArrival->id)
                ->where('queue.1.position', 2)
            );
        } finally {
            Carbon::setTestNow();
        }
    }

    public function test_walk_in_is_added_at_the_end_of_the_assigned_vets_queue(): void
    {
        $vet = $this->makeUser(Role::Veterinario);
        $appointment = $this->makeAppointment(['vet_id' => $vet->id, 'scheduled_date' => today()->toDateString()]);
        $appointment->update(['status' => 'en_espera', 'arrived_at' => now()->subMinute()]);
        $owner = Owner::factory()->create();
        $pet = Pet::factory()->for($owner)->create();

        $this->actingAs($this->makeUser(Role::Recepcionista))
            ->post('/atencion-sin-cita', ['pet_id' => $pet->id, 'vet_id' => $vet->id, 'reason' => 'Urgencia'])
            ->assertRedirect();

        $this->get("/cola?vet_id={$vet->id}")->assertInertia(fn (Assert $page) => $page
            ->where('queue.0.id', $appointment->id)
            ->where('queue.1.is_walk_in', true)
            ->where('queue.1.position', 2)
        );
    }

    public function test_dead_or_inactive_pet_cannot_be_scheduled_received_or_walked_in_and_future_visits_are_cancelled(): void
    {
        $vet = $this->makeUser(Role::Veterinario);
        $owner = Owner::factory()->create();
        $pet = Pet::factory()->for($owner)->create();
        $futureAppointment = $this->makeAppointment(['pet_id' => $pet->id, 'vet_id' => $vet->id]);
        $pastAppointment = $this->makeAppointment([
            'pet_id' => $pet->id,
            'vet_id' => $vet->id,
            'scheduled_date' => now()->subDay()->toDateString(),
        ]);
        $this->actingAs($this->makeUser(Role::Recepcionista));

        $this->post("/mascotas/{$pet->id}/estado", [
            'status' => 'baja', 'date' => now()->toDateString(), 'reason' => 'Traslado',
        ])->assertRedirect();

        $this->assertSame('baja', $pet->fresh()->status->value);
        $this->assertSame('cancelada', $futureAppointment->fresh()->status->value);
        $this->assertNotEmpty($futureAppointment->fresh()->cancellation_reason);
        $this->post('/citas', [
            'pet_id' => $pet->id, 'vet_id' => $vet->id, 'date' => now()->addDay()->toDateString(),
            'time' => '09:00', 'reason' => 'Control',
        ])->assertSessionHasErrors('pet_id');
        $this->post("/citas/{$pastAppointment->id}/llegada", [])->assertSessionHasErrors('pet_id');
        $this->post('/atencion-sin-cita', [
            'pet_id' => $pet->id, 'vet_id' => $vet->id, 'reason' => 'Urgencia',
        ])->assertSessionHasErrors('pet_id');
    }

    public function test_pet_discharge_requires_a_reason_and_a_date_not_in_the_future(): void
    {
        $pet = Pet::factory()->for(Owner::factory())->create();

        $this->actingAs($this->makeUser(Role::Recepcionista))
            ->post("/mascotas/{$pet->id}/estado", ['status' => 'baja', 'date' => now()->addDay()->toDateString(), 'reason' => ''])
            ->assertSessionHasErrors([
                'reason' => 'El campo motivo es obligatorio.',
                'date' => 'El campo fecha debe ser una fecha anterior o igual a hoy.',
            ]);

        $this->assertSame('activo', $pet->fresh()->status->value);
    }

    public function test_only_veterinarians_can_register_death(): void
    {
        $owner = Owner::factory()->create();
        $pet = Pet::factory()->for($owner)->create();
        $payload = ['status' => 'fallecido', 'date' => now()->toDateString(), 'reason' => 'Causa registrada'];

        $this->actingAs($this->makeUser(Role::Recepcionista))
            ->post("/mascotas/{$pet->id}/estado", $payload)
            ->assertForbidden();

        $this->actingAs($this->makeUser(Role::Veterinario))
            ->post("/mascotas/{$pet->id}/estado", $payload)
            ->assertRedirect();

        $this->assertSame('fallecido', $pet->fresh()->status->value);
    }

    public function test_role_access_matches_a2_for_reads_and_writes(): void
    {
        $owner = Owner::factory()->create();
        $pet = Pet::factory()->for($owner)->create();
        $vet = $this->makeUser(Role::Veterinario);
        $receptionist = $this->makeUser(Role::Recepcionista);
        $admin = $this->makeUser(Role::Administrador);

        $this->actingAs($vet)->get('/directorio')->assertOk();
        $this->get("/propietarios/{$owner->id}")->assertOk();
        $this->get('/agenda')->assertOk();
        $this->get('/cola')->assertOk();
        $this->post('/propietarios', $this->ownerData())->assertForbidden();

        $this->actingAs($receptionist)->post('/propietarios', $this->ownerData())->assertRedirect();
        $this->actingAs($admin)->post('/propietarios', $this->ownerData())->assertRedirect();
        $this->actingAs($admin)->post("/mascotas/{$pet->id}/estado", [
            'status' => 'baja', 'date' => now()->toDateString(), 'reason' => 'Administración',
        ])->assertForbidden();
    }

    public function test_owner_pet_and_appointment_mutations_are_audited_in_their_modules(): void
    {
        $actor = $this->makeUser(Role::Recepcionista);
        $owner = Owner::factory()->create();
        $this->actingAs($actor)->put("/propietarios/{$owner->id}", $this->ownerData(['ci' => $owner->ci]))
            ->assertRedirect();

        $this->post("/propietarios/{$owner->id}/mascotas", $this->petData())->assertRedirect();
        $pet = Pet::query()->firstOrFail();
        $this->put("/mascotas/{$pet->id}", $this->petData(['name' => 'Updated pet']))->assertRedirect();
        $vet = $this->makeUser(Role::Veterinario);
        $appointment = $this->makeAppointment(['pet_id' => $pet->id, 'vet_id' => $vet->id]);
        $this->put("/citas/{$appointment->id}", [
            'vet_id' => $vet->id, 'date' => now()->addDays(2)->toDateString(), 'time' => '09:00',
        ])->assertRedirect();
        $this->post("/citas/{$appointment->id}/cancelar", ['reason' => 'Cambio solicitado'])
            ->assertRedirect();

        $this->assertDatabaseHas('audit_logs', ['module' => 'propietarios']);
        $this->assertDatabaseHas('audit_logs', ['module' => 'mascotas']);
        $this->assertDatabaseHas('audit_logs', ['module' => 'citas']);
    }

    public function test_demo_seeder_creates_owners_pets_and_todays_vet_appointments(): void
    {
        Artisan::call('db:seed', ['--class' => 'ClinicDemoSeeder', '--no-interaction' => true]);

        $this->assertGreaterThan(0, Owner::query()->count());
        $this->assertGreaterThan(0, Pet::query()->count());
        $this->assertGreaterThan(0, Appointment::query()
            ->whereDate('scheduled_date', now()->toDateString())
            ->whereHas('vet', fn ($query) => $query->where('role', Role::Veterinario->value))
            ->count());
    }

    public function test_agenda_preselects_the_requested_pet_for_staff_who_can_schedule(): void
    {
        $pet = Pet::factory()->for(Owner::factory())->create();

        $this->actingAs($this->makeUser(Role::Recepcionista))
            ->get('/agenda?pet_id='.$pet->id.'&reason=Vacunación: Rabia')
            ->assertOk()->assertInertia(fn (Assert $page) => $page->component('Agenda')
            ->where('preselected.pet.id', $pet->id)
            ->where('preselected.pet.name', $pet->name)
            ->where('preselected.pet.owner.full_name', $pet->owner->full_name)
            ->where('preselected.reason', 'Vacunación: Rabia'));

        $this->actingAs($this->makeUser(Role::Veterinario))
            ->get('/agenda?pet_id='.$pet->id)
            ->assertOk()->assertInertia(fn (Assert $page) => $page->where('preselected', null));

        $this->actingAs($this->makeUser(Role::Recepcionista))->get('/agenda')
            ->assertOk()->assertInertia(fn (Assert $page) => $page->where('preselected', null));
    }

    private function makeUser(Role $role): User
    {
        return User::factory()->create(['role' => $role]);
    }

    private function makeAppointment(array $attributes = []): Appointment
    {
        $owner = Owner::factory()->create();
        $pet = Pet::factory()->for($owner)->create();
        $vet = $this->makeUser(Role::Veterinario);

        return Appointment::factory()->for($pet)->for($vet, 'vet')->create([
            'scheduled_date' => now()->addDay()->toDateString(),
            'scheduled_time' => sprintf(
                '%02d:%02d',
                8 + intdiv(Appointment::query()->count(), 2),
                (Appointment::query()->count() % 2) * 30,
            ),
            'status' => 'programada',
            ...$attributes,
        ]);
    }

    private function ownerData(array $overrides = []): array
    {
        return [
            'ci' => (string) fake()->unique()->numerify('#######'),
            'first_name' => 'Ana',
            'last_name' => 'Pérez',
            'phone' => '70123456',
            'address' => 'Calle Principal 123',
            'email' => 'ana'.fake()->unique()->numerify('####').'@example.test',
            ...$overrides,
        ];
    }

    private function petData(array $overrides = []): array
    {
        return [
            'name' => 'Luna',
            'species' => 'canino',
            'breed' => 'Mestiza',
            'sex' => 'hembra',
            'birth_date' => now()->subYears(2)->toDateString(),
            'color' => 'Marrón',
            'distinguishing_marks' => 'Mancha blanca',
            'is_sterilized' => true,
            ...$overrides,
        ];
    }
}
