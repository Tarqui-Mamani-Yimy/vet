<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Models\Pet;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LocalizationTest extends TestCase
{
    use RefreshDatabase;

    public function test_application_locale_is_spanish(): void
    {
        $this->assertSame('es', app()->getLocale());
    }

    public function test_generic_validation_messages_and_attribute_names_are_in_spanish(): void
    {
        $veterinarian = User::factory()->create(['role' => Role::Veterinario]);
        $pet = Pet::factory()->create();

        $this->actingAs($veterinarian)
            ->post('/mascotas/'.$pet->id.'/consultas', [
                'reason' => 'Control',
                'anamnesis' => 'Sin novedades',
                'physical_exam' => 'Normal',
                'temperature' => 'abc',
            ])
            ->assertSessionHasErrors([
                'weight' => 'El campo peso es obligatorio.',
                'temperature' => 'El campo temperatura debe ser un número.',
            ]);
    }

    public function test_login_failure_message_is_in_spanish(): void
    {
        $this->assertSame('Estas credenciales no coinciden con nuestros registros.', __('auth.failed'));
    }
}
