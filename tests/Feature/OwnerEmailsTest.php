<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Mail\AppointmentMail;
use App\Mail\PrescriptionMail;
use App\Mail\ReceiptMail;
use App\Mail\VaccineCardMail;
use App\Mail\VaccineReminderMail;
use App\Models\Appointment;
use App\Models\AuditLog;
use App\Models\Charge;
use App\Models\Consultation;
use App\Models\Owner;
use App\Models\Pet;
use App\Models\Service;
use App\Models\Treatment;
use App\Models\User;
use App\Models\Vaccine;
use App\Models\VaccineApplication;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class OwnerEmailsTest extends TestCase
{
    use RefreshDatabase;

    public function test_prescription_is_queued_to_the_owner_with_the_treatment_details_and_audited(): void
    {
        Mail::fake();
        config(['clinic.name' => 'Clínica Huellitas']);
        $treatment = $this->makeTreatment(['medication_name' => 'Meloxicam veterinario', 'dose_mg' => 1.85, 'frequency' => 'Cada 24 horas',
            'duration_days' => 5, 'instructions' => 'Administrar con comida.']);
        $owner = $treatment->consultation->pet->owner;

        $this->actingAs($treatment->vet)->from("/tratamientos/{$treatment->id}/receta")
            ->post("/tratamientos/{$treatment->id}/receta/enviar")
            ->assertRedirect("/tratamientos/{$treatment->id}/receta")
            ->assertSessionHas('success', "Se envió la receta a {$owner->email}.");

        Mail::assertQueued(PrescriptionMail::class, function (PrescriptionMail $mail) use ($owner, $treatment): bool {
            $mail->assertSeeInHtml('Meloxicam veterinario');
            $mail->assertSeeInHtml('1,85 mg');
            $mail->assertSeeInHtml('Cada 24 horas');
            $mail->assertSeeInHtml('5 días');
            $mail->assertSeeInHtml('Administrar con comida.');
            $mail->assertSeeInHtml($treatment->consultation->pet->name);
            $mail->assertDontSeeInHtml($treatment->consultation->diagnosis);

            return $mail->hasTo($owner->email) && $mail->envelope()->subject === "Receta de {$treatment->consultation->pet->name} — Clínica Huellitas";
        });
        $this->assertDatabaseHas('audit_logs', ['user_id' => $treatment->vet->id, 'module' => 'historia_clinica', 'action' => 'prescription_emailed']);
        $this->assertSame($owner->email, AuditLog::query()->where('action', 'prescription_emailed')->sole()->new_values['email']);
    }

    public function test_prescription_email_follows_prescription_access_and_readiness_rules(): void
    {
        Mail::fake();
        $treatment = $this->makeTreatment();

        foreach ([Role::Administrador, Role::Recepcionista] as $role) {
            $this->actingAs(User::factory()->create(['role' => $role]))->post("/tratamientos/{$treatment->id}/receta/enviar")->assertRedirect();
        }
        Mail::assertQueuedCount(2);

        $incomplete = $this->makeTreatment(['frequency' => '']);
        $this->post("/tratamientos/{$incomplete->id}/receta/enviar")->assertStatus(422);
        Mail::assertQueuedCount(2);

        auth()->logout();
        $this->post("/tratamientos/{$treatment->id}/receta/enviar")->assertRedirect('/login');
        Mail::assertQueuedCount(2);
    }

    public function test_vaccine_reminders_go_once_per_pet_for_boosters_due_within_three_days(): void
    {
        Mail::fake();
        $this->travelTo('2026-06-10 08:00:00');
        $rabies = Vaccine::factory()->create(['name' => 'Rabia canina']);
        $parvo = Vaccine::factory()->create(['name' => 'Polivalente canina']);
        $pet = Pet::factory()->for(Owner::factory())->create(['name' => 'Rocky']);
        $dueToday = $this->apply($pet, $rabies, '2026-06-10');
        $dueInThree = $this->apply($pet, $parvo, '2026-06-13');

        $this->artisan('vaccines:send-reminders')->assertSuccessful();

        Mail::assertQueuedCount(1);
        Mail::assertQueued(VaccineReminderMail::class, function (VaccineReminderMail $mail) use ($pet): bool {
            $mail->assertSeeInHtml('Rocky');
            $mail->assertSeeInHtml('Rabia canina');
            $mail->assertSeeInHtml('10/06/2026');
            $mail->assertSeeInHtml('Polivalente canina');
            $mail->assertSeeInHtml('13/06/2026');

            return $mail->hasTo($pet->owner->email) && $mail->envelope()->subject === 'Recordatorio de vacunas de Rocky';
        });
        $this->assertNotNull($dueToday->fresh()->reminder_sent_at);
        $this->assertNotNull($dueInThree->fresh()->reminder_sent_at);

        $this->artisan('vaccines:send-reminders')->assertSuccessful();
        Mail::assertQueuedCount(1);
    }

    public function test_vaccine_reminders_skip_later_overdue_superseded_completed_and_inactive_cases(): void
    {
        Mail::fake();
        $this->travelTo('2026-06-10 08:00:00');
        $vaccine = Vaccine::factory()->create();
        $this->apply(Pet::factory()->for(Owner::factory())->create(), $vaccine, '2026-06-14');
        $this->apply(Pet::factory()->for(Owner::factory())->create(), $vaccine, '2026-06-09');
        $superseded = Pet::factory()->for(Owner::factory())->create();
        $this->apply($superseded, $vaccine, '2026-06-11', appliedAt: '2026-05-01');
        $this->apply($superseded, $vaccine, '2027-06-11', appliedAt: '2026-06-01');
        $this->apply(Pet::factory()->for(Owner::factory())->create(), $vaccine, null);
        $this->apply(Pet::factory()->for(Owner::factory())->create(['status' => 'fallecido']), $vaccine, '2026-06-11');

        $this->artisan('vaccines:send-reminders')->assertSuccessful();

        Mail::assertNothingQueued();
    }

    public function test_vaccine_reminder_mail_still_renders_after_queue_serialization(): void
    {
        $pet = Pet::factory()->for(Owner::factory())->create(['name' => 'Kira']);
        $this->apply($pet, Vaccine::factory()->create(['name' => 'Tos de las perreras']), '2026-06-12');
        $this->apply($pet, Vaccine::factory()->create(['name' => 'Rabia canina']), '2026-06-11');

        $mail = unserialize(serialize(new VaccineReminderMail($pet, $pet->vaccineApplications()->get())));

        $html = $mail->render();
        $this->assertStringContainsString('Kira', $html);
        $this->assertLessThan(strpos($html, 'Tos de las perreras'), strpos($html, 'Rabia canina'));
    }

    public function test_vaccine_reminders_are_scheduled_daily_at_eight_without_overlapping(): void
    {
        $event = collect(app(Schedule::class)->events())->first(fn ($event): bool => str_contains($event->command ?? '', 'vaccines:send-reminders'));

        $this->assertNotNull($event);
        $this->assertSame('0 8 * * *', $event->expression);
        $this->assertTrue($event->withoutOverlapping);
    }

    public function test_vaccine_card_is_queued_to_the_owner_with_every_application_and_audited(): void
    {
        Mail::fake();
        $pet = Pet::factory()->for(Owner::factory())->create(['name' => 'Mishi']);
        $this->apply($pet, Vaccine::factory()->create(['name' => 'Triple felina']), '2026-07-01', appliedAt: '2026-06-03');
        $this->apply($pet, Vaccine::factory()->create(['name' => 'Rabia felina']), null, appliedAt: '2026-05-20');
        $receptionist = User::factory()->create(['role' => Role::Recepcionista]);

        $this->actingAs($receptionist)->from("/mascotas/{$pet->id}/carnet-vacunas")->post("/mascotas/{$pet->id}/carnet-vacunas/enviar")
            ->assertRedirect("/mascotas/{$pet->id}/carnet-vacunas")
            ->assertSessionHas('success', "Se envió el carnet de vacunas a {$pet->owner->email}.");

        Mail::assertQueued(VaccineCardMail::class, function (VaccineCardMail $mail) use ($pet): bool {
            $mail->assertSeeInHtml('Triple felina');
            $mail->assertSeeInHtml('03/06/2026');
            $mail->assertSeeInHtml('01/07/2026');
            $mail->assertSeeInHtml('Rabia felina');
            $mail->assertSeeInHtml('Esquema completo');

            return $mail->hasTo($pet->owner->email) && $mail->envelope()->subject === 'Carnet de vacunas de Mishi';
        });
        $this->assertDatabaseHas('audit_logs', ['user_id' => $receptionist->id, 'action' => 'vaccine_card_emailed']);
    }

    public function test_empty_vaccine_card_is_not_sent(): void
    {
        Mail::fake();
        $pet = Pet::factory()->for(Owner::factory())->create();

        $this->actingAs(User::factory()->create(['role' => Role::Veterinario]))->post("/mascotas/{$pet->id}/carnet-vacunas/enviar")
            ->assertRedirect()->assertSessionHas('error', 'El paciente no registra vacunas aplicadas.');

        Mail::assertNothingQueued();
        $this->assertDatabaseMissing('audit_logs', ['action' => 'vaccine_card_emailed']);
    }

    public function test_receipt_is_queued_to_the_owner_with_items_payments_and_balance_and_audited(): void
    {
        Mail::fake();
        $cashier = User::factory()->create(['role' => Role::Recepcionista]);
        $charge = $this->makeCharge($cashier, paid: '60.00');
        $owner = $charge->consultation->pet->owner;

        $this->actingAs($cashier)->from("/cobros/{$charge->id}/comprobante")->post("/cobros/{$charge->id}/comprobante/enviar")
            ->assertRedirect("/cobros/{$charge->id}/comprobante")
            ->assertSessionHas('success', "Se envió el comprobante a {$owner->email}.");

        Mail::assertQueued(ReceiptMail::class, function (ReceiptMail $mail) use ($owner, $charge): bool {
            $mail->assertSeeInHtml('Curación');
            $mail->assertSeeInHtml('Bs 150,00');
            $mail->assertSeeInHtml('Bs 60,00');
            $mail->assertSeeInHtml('Bs 90,00');
            $mail->assertSeeInHtml('Efectivo');

            return $mail->hasTo($owner->email) && $mail->envelope()->subject === 'Comprobante de pago N.º '.str_pad((string) $charge->id, 6, '0', STR_PAD_LEFT);
        });
        $this->assertDatabaseHas('audit_logs', ['user_id' => $cashier->id, 'module' => 'caja', 'action' => 'receipt_emailed']);
    }

    public function test_receipt_email_is_limited_to_administrators_and_receptionists(): void
    {
        Mail::fake();
        $charge = $this->makeCharge(User::factory()->create(['role' => Role::Recepcionista]), paid: '150.00');
        Mail::assertQueuedCount(1);

        $this->actingAs(User::factory()->create(['role' => Role::Veterinario]))->post("/cobros/{$charge->id}/comprobante/enviar")->assertForbidden();
        Mail::assertQueuedCount(1);
        $this->actingAs(User::factory()->create(['role' => Role::Administrador]))->post("/cobros/{$charge->id}/comprobante/enviar")->assertRedirect();
        Mail::assertQueuedCount(2);
    }

    public function test_scheduling_and_rescheduling_an_appointment_queue_a_confirmation_to_the_owner(): void
    {
        Mail::fake();
        $this->travelTo('2026-06-10 09:00:00');
        $vet = User::factory()->create(['role' => Role::Veterinario, 'name' => 'Dra. Paredes']);
        $pet = Pet::factory()->for(Owner::factory())->create(['name' => 'Kira']);
        $this->actingAs(User::factory()->create(['role' => Role::Recepcionista]));

        $this->post('/citas', ['pet_id' => $pet->id, 'vet_id' => $vet->id, 'date' => '2026-06-12', 'time' => '15:30', 'reason' => 'Control'])->assertRedirect();
        $appointment = Appointment::query()->sole();
        Mail::assertQueued(AppointmentMail::class, function (AppointmentMail $mail) use ($pet): bool {
            $mail->assertSeeInHtml('Kira');
            $mail->assertSeeInHtml('12/06/2026');
            $mail->assertSeeInHtml('15:30');
            $mail->assertSeeInHtml('Dra. Paredes');

            return $mail->hasTo($pet->owner->email) && $mail->envelope()->subject === 'Cita confirmada para Kira';
        });

        $appointment->update(['reminder_sent_at' => now()]);
        $this->put("/citas/{$appointment->id}", ['vet_id' => $vet->id, 'date' => '2026-06-15', 'time' => '10:00'])->assertRedirect();
        Mail::assertQueued(AppointmentMail::class, fn (AppointmentMail $mail): bool => $mail->envelope()->subject === 'Cita reprogramada para Kira'
            && str_contains($mail->render(), '15/06/2026') && str_contains($mail->render(), '10:00'));
        $this->assertNull($appointment->fresh()->reminder_sent_at);
        Mail::assertQueuedCount(2);
    }

    public function test_appointment_reminders_go_once_the_day_before_only_for_programmed_appointments(): void
    {
        Mail::fake();
        $this->travelTo('2026-06-10 08:00:00');
        $tomorrow = Appointment::factory()->create(['scheduled_date' => '2026-06-11', 'scheduled_time' => '09:30', 'status' => 'programada']);
        Appointment::factory()->create(['scheduled_date' => '2026-06-11', 'scheduled_time' => '10:30', 'status' => 'cancelada']);
        Appointment::factory()->create(['scheduled_date' => '2026-06-12', 'scheduled_time' => '09:30', 'status' => 'programada']);
        Appointment::factory()->create(['scheduled_date' => '2026-06-10', 'scheduled_time' => '17:00', 'status' => 'programada']);

        $this->artisan('appointments:send-reminders')->assertSuccessful();

        Mail::assertQueuedCount(1);
        Mail::assertQueued(AppointmentMail::class, fn (AppointmentMail $mail): bool => $mail->hasTo($tomorrow->pet->owner->email)
            && $mail->envelope()->subject === 'Recordatorio: cita de '.$tomorrow->pet->name.' mañana');
        $this->assertNotNull($tomorrow->fresh()->reminder_sent_at);

        $this->artisan('appointments:send-reminders')->assertSuccessful();
        Mail::assertQueuedCount(1);

        $event = collect(app(Schedule::class)->events())->first(fn ($event): bool => str_contains($event->command ?? '', 'appointments:send-reminders'));
        $this->assertSame('0 8 * * *', $event?->expression);
    }

    public function test_cash_payment_stores_the_cash_handed_over_shows_the_change_and_emails_the_receipt_automatically(): void
    {
        Mail::fake();
        $cashier = User::factory()->create(['role' => Role::Recepcionista]);
        $charge = $this->makeCharge($cashier, paid: '100.00', cashReceived: '150.00');
        $owner = $charge->consultation->pet->owner;

        $this->assertDatabaseHas('payments', ['charge_id' => $charge->id, 'amount' => '100.00', 'cash_received' => '150.00']);
        $this->get("/cobros/{$charge->id}/comprobante")->assertInertia(fn (AssertableInertia $page) => $page
            ->where('charge.payments.0.cash_received', '150.00')
            ->where('charge.payments.0.change', '50.00'));
        Mail::assertQueued(ReceiptMail::class, function (ReceiptMail $mail) use ($owner): bool {
            $mail->assertSeeInHtml('Recibido');
            $mail->assertSeeInHtml('Bs 150,00');
            $mail->assertSeeInHtml('Cambio');
            $mail->assertSeeInHtml('Bs 50,00');

            return $mail->hasTo($owner->email);
        });
        $this->assertDatabaseHas('audit_logs', ['action' => 'receipt_emailed', 'user_id' => $cashier->id]);
    }

    public function test_cash_handed_over_must_cover_the_amount_and_is_ignored_for_other_methods(): void
    {
        Mail::fake();
        $cashier = User::factory()->create(['role' => Role::Recepcionista]);
        $service = Service::factory()->create(['price' => '100.00', 'is_active' => true]);
        $consultation = Consultation::factory()->for(Pet::factory()->for(Owner::factory()))->create(['status' => 'cerrada', 'closed_at' => now()]);
        $this->actingAs($cashier)->post('/caja/abrir', ['currencies' => ['BOB'], 'counts' => ['BOB' => []], 'confirm_zero' => true]);
        $payload = ['consultation_id' => $consultation->id, 'items' => [['service_id' => $service->id, 'quantity' => 1]]];

        $this->post('/cobros', [...$payload, 'payment' => ['method' => 'efectivo', 'amount' => '100.00', 'cash_received' => '80.00']])
            ->assertSessionHasErrors(['payment.cash_received' => 'El efectivo entregado no puede ser menor al monto a cobrar.']);
        Mail::assertNothingQueued();

        $this->post('/cobros', [...$payload, 'payment' => ['method' => 'qr', 'amount' => '100.00', 'cash_received' => '200.00']])->assertRedirect();
        $this->assertDatabaseHas('payments', ['method' => 'qr', 'cash_received' => null]);
    }

    public function test_adding_a_balance_payment_also_emails_the_updated_receipt(): void
    {
        Mail::fake();
        $cashier = User::factory()->create(['role' => Role::Recepcionista]);
        $charge = $this->makeCharge($cashier, paid: '50.00');
        Mail::assertQueuedCount(1);

        $this->post("/cobros/{$charge->id}/pagos", ['method' => 'efectivo', 'amount' => '100.00', 'cash_received' => '100.00'])
            ->assertRedirect("/cobros/{$charge->id}/comprobante")
            ->assertSessionHas('success', 'Pago registrado. Se envió el comprobante a '.$charge->consultation->pet->owner->email.'.');

        Mail::assertQueuedCount(2);
        $this->assertDatabaseHas('payments', ['charge_id' => $charge->id, 'amount' => '100.00', 'cash_received' => '100.00']);
    }

    private function makeCharge(User $cashier, string $paid, ?string $cashReceived = null): Charge
    {
        $service = Service::factory()->create(['name' => 'Curación', 'price' => '150.00', 'is_active' => true]);
        $consultation = Consultation::factory()->for(Pet::factory()->for(Owner::factory()))->create(['status' => 'cerrada', 'closed_at' => now()]);
        $this->actingAs($cashier)->post('/caja/abrir', ['currencies' => ['BOB'], 'counts' => ['BOB' => []], 'confirm_zero' => true])->assertRedirect();
        $this->post('/cobros', [
            'consultation_id' => $consultation->id,
            'items' => [['service_id' => $service->id, 'quantity' => 1]],
            'payment' => array_filter(['method' => 'efectivo', 'amount' => $paid, 'cash_received' => $cashReceived]),
        ])->assertRedirect();

        return Charge::query()->where('consultation_id', $consultation->id)->sole();
    }

    private function apply(Pet $pet, Vaccine $vaccine, ?string $nextDose, string $appliedAt = '2026-05-10'): VaccineApplication
    {
        return VaccineApplication::factory()->create([
            'pet_id' => $pet->id, 'vaccine_id' => $vaccine->id, 'applied_at' => $appliedAt,
            'next_dose_date' => $nextDose, 'scheme_complete' => $nextDose === null,
        ]);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    private function makeTreatment(array $attributes = []): Treatment
    {
        $vet = User::factory()->create(['role' => Role::Veterinario]);
        $pet = Pet::factory()->for(Owner::factory())->create();
        $consultation = Consultation::factory()->create(['pet_id' => $pet->id, 'vet_id' => $vet->id, 'diagnosis' => 'Diagnóstico confidencial XYZ']);

        return Treatment::factory()->create(['consultation_id' => $consultation->id, 'vet_id' => $vet->id, ...$attributes]);
    }
}
