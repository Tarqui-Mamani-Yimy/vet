<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Mail\PrescriptionMail;
use App\Models\AuditLog;
use App\Models\Consultation;
use App\Models\Owner;
use App\Models\Pet;
use App\Models\Treatment;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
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
