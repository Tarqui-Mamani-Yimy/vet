<?php

namespace Tests\Feature;

use App\Enums\ConsultationStatus;
use App\Enums\PaymentStatus;
use App\Enums\Role;
use App\Models\Consultation;
use App\Models\ConsultationService;
use App\Models\Pet;
use App\Models\Service;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ConsultationServicesTest extends TestCase
{
    use RefreshDatabase;

    public function test_owning_vet_can_sync_consultation_services_and_show_exposes_the_contract(): void
    {
        $vet = $this->makeUser(Role::Veterinario);
        $consultation = $this->makeConsultation($vet);
        $first = Service::factory()->create(['name' => 'Consulta general', 'price' => '100.00']);
        $second = Service::factory()->create(['name' => 'Vacunación', 'price' => '80.00']);

        $this->actingAs($vet)->put('/consultas/'.$consultation->id.'/servicios', [
            'items' => [
                ['service_id' => $first->id, 'quantity' => 2],
                ['service_id' => $second->id, 'quantity' => 1],
            ],
        ])->assertRedirect();

        $this->assertDatabaseHas('consultation_services', [
            'consultation_id' => $consultation->id,
            'service_id' => $first->id,
            'quantity' => 2,
        ]);
        $this->assertDatabaseHas('audit_logs', [
            'module' => 'historia_clinica',
            'action' => 'services_updated',
        ]);
        $this->actingAs($vet)->get('/mascotas/'.$consultation->pet_id.'/historia')
            ->assertInertia(fn (Assert $page) => $page
                ->where('consultations.0.services.0.service_id', $first->id)
                ->where('consultations.0.services.0.name', 'Consulta general')
                ->where('consultations.0.services.0.price', '100.00')
                ->where('consultations.0.services.0.quantity', 2)
                ->where('serviceOptions.0.id', $first->id)
                ->where('serviceOptions.0.name', 'Consulta general')
                ->where('serviceOptions.0.price', '100.00'));
    }

    public function test_only_the_owning_vet_can_sync_open_consultation_services(): void
    {
        $owner = $this->makeUser(Role::Veterinario);
        $otherVet = $this->makeUser(Role::Veterinario);
        $consultation = $this->makeConsultation($owner);
        $service = Service::factory()->create();

        $this->actingAs($otherVet)->put('/consultas/'.$consultation->id.'/servicios', [
            'items' => [['service_id' => $service->id, 'quantity' => 1]],
        ])->assertForbidden();

        $consultation->update(['status' => ConsultationStatus::Cerrada]);
        $this->actingAs($owner)->put('/consultas/'.$consultation->id.'/servicios', [
            'items' => [['service_id' => $service->id, 'quantity' => 1]],
        ])->assertForbidden();
    }

    public function test_inactive_service_is_rejected_when_syncing_consultation_services(): void
    {
        $vet = $this->makeUser(Role::Veterinario);
        $consultation = $this->makeConsultation($vet);
        $service = Service::factory()->create(['is_active' => false]);

        $this->actingAs($vet)->put('/consultas/'.$consultation->id.'/servicios', [
            'items' => [['service_id' => $service->id, 'quantity' => 1]],
        ])->assertSessionHasErrors('items.0.service_id');

        $this->assertDatabaseCount('consultation_services', 0);
    }

    public function test_empty_service_items_clear_the_consultation_services(): void
    {
        $vet = $this->makeUser(Role::Veterinario);
        $consultation = $this->makeConsultation($vet);
        $service = Service::factory()->create();
        ConsultationService::factory()->create([
            'consultation_id' => $consultation->id,
            'service_id' => $service->id,
            'quantity' => 2,
        ]);

        $this->actingAs($vet)->put('/consultas/'.$consultation->id.'/servicios', ['items' => []])
            ->assertRedirect()
            ->assertSessionDoesntHaveErrors();

        $this->assertDatabaseMissing('consultation_services', [
            'consultation_id' => $consultation->id,
            'service_id' => $service->id,
        ]);
    }

    public function test_cash_pending_attentions_include_only_active_consultation_services(): void
    {
        $vet = $this->makeUser(Role::Veterinario);
        $consultation = $this->makeConsultation($vet, ['status' => ConsultationStatus::Cerrada]);
        $active = Service::factory()->create(['name' => 'Activo', 'price' => '50.00']);
        $inactive = Service::factory()->create(['name' => 'Inactivo', 'price' => '70.00', 'is_active' => false]);
        ConsultationService::factory()->create(['consultation_id' => $consultation->id, 'service_id' => $active->id, 'quantity' => 2]);
        ConsultationService::factory()->create(['consultation_id' => $consultation->id, 'service_id' => $inactive->id, 'quantity' => 1]);

        $cashier = $this->makeUser(Role::Recepcionista);
        $this->actingAs($cashier)->get('/caja')->assertOk()->assertInertia(fn (Assert $page) => $page
            ->where('pendingAttentions.0.services.0.service_id', $active->id)
            ->where('pendingAttentions.0.services.0.name', 'Activo')
            ->where('pendingAttentions.0.services.0.price', '50.00')
            ->where('pendingAttentions.0.services.0.quantity', 2)
            ->has('pendingAttentions.0.services', 1));
    }

    public function test_existing_charge_post_contract_still_works(): void
    {
        $vet = $this->makeUser(Role::Veterinario);
        $consultation = $this->makeConsultation($vet, ['status' => ConsultationStatus::Cerrada]);
        $service = Service::factory()->create(['price' => '100.00']);
        $cashier = $this->makeUser(Role::Recepcionista);
        $this->actingAs($cashier)->post('/caja/abrir', ['currencies' => ['BOB'], 'counts' => ['BOB' => []], 'confirm_zero' => true])->assertRedirect();

        $this->post('/cobros', [
            'consultation_id' => $consultation->id,
            'items' => [['service_id' => $service->id, 'quantity' => 1]],
            'payment' => ['method' => 'qr', 'amount' => '100.00'],
        ])->assertRedirect();

        $this->assertDatabaseHas('charges', ['consultation_id' => $consultation->id, 'total' => '100.00']);
        $this->assertDatabaseHas('consultations', ['id' => $consultation->id, 'payment_status' => PaymentStatus::Pagada->value]);
    }

    private function makeUser(Role $role): User
    {
        return User::factory()->create(['role' => $role]);
    }

    private function makeConsultation(User $vet, array $attributes = []): Consultation
    {
        return Consultation::factory()->for(Pet::factory())->for($vet, 'vet')->create($attributes);
    }
}
