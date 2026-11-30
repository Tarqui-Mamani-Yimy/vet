<?php

namespace Tests\Feature;

use App\Enums\PetStatus;
use App\Enums\Role;
use App\Models\AuditLog;
use App\Models\Owner;
use App\Models\Pet;
use App\Models\PetPhoto;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PetPhotoTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');
    }

    public function test_upload_converts_to_webp_scales_down_marks_first_as_primary_and_is_audited(): void
    {
        $pet = $this->makePet();

        $this->actingAs($this->makeUser(Role::Recepcionista))
            ->post("/mascotas/{$pet->id}/fotos", ['photo' => UploadedFile::fake()->image('firulais.jpg', 2400, 1200)])
            ->assertRedirect()->assertSessionHasNoErrors();

        $photo = PetPhoto::query()->sole();
        $this->assertTrue($photo->is_primary);
        $this->assertStringEndsWith('.webp', $photo->path);
        Storage::disk('local')->assertExists($photo->path);
        $this->assertSame('image/webp', finfo_buffer(finfo_open(FILEINFO_MIME_TYPE), Storage::disk('local')->get($photo->path)));
        [$width, $height] = getimagesizefromstring(Storage::disk('local')->get($photo->path));
        $this->assertSame([1600, 800], [$width, $height]);
        $this->assertSame([1600, 800], [$photo->width, $photo->height]);
        $this->assertSame('pet_photo_uploaded', AuditLog::query()->where('module', 'mascotas')->sole()->action);
    }

    public function test_later_uploads_are_not_primary_and_primary_can_be_switched_keeping_only_one(): void
    {
        $pet = $this->makePet();
        $receptionist = $this->makeUser(Role::Recepcionista);
        foreach (['a.png', 'b.png'] as $name) {
            $this->actingAs($receptionist)->post("/mascotas/{$pet->id}/fotos", ['photo' => UploadedFile::fake()->image($name, 400, 400)]);
        }
        [$first, $second] = PetPhoto::query()->orderBy('id')->get()->all();
        $this->assertTrue($first->is_primary);
        $this->assertFalse($second->is_primary);

        $this->patch("/mascotas/{$pet->id}/fotos/{$second->id}/principal")->assertRedirect();

        $this->assertFalse($first->fresh()->is_primary);
        $this->assertTrue($second->fresh()->is_primary);
        $this->assertSame(1, $pet->photos()->where('is_primary', true)->count());
        $this->assertTrue(AuditLog::query()->where('action', 'pet_photo_primary_changed')->exists());
    }

    public function test_deleting_the_primary_photo_removes_the_file_and_promotes_the_newest_remaining(): void
    {
        $pet = $this->makePet();
        $admin = $this->makeUser(Role::Administrador);
        foreach (['a.png', 'b.png', 'c.png'] as $name) {
            $this->actingAs($admin)->post("/mascotas/{$pet->id}/fotos", ['photo' => UploadedFile::fake()->image($name, 300, 300)]);
        }
        [$primary, , $newest] = PetPhoto::query()->orderBy('id')->get()->all();

        $this->delete("/mascotas/{$pet->id}/fotos/{$primary->id}")->assertRedirect();

        $this->assertModelMissing($primary);
        Storage::disk('local')->assertMissing($primary->path);
        $this->assertTrue($newest->fresh()->is_primary);
        $this->assertTrue(AuditLog::query()->where('action', 'pet_photo_deleted')->exists());
    }

    public function test_veterinarian_cannot_manage_photos_but_every_role_can_view_them(): void
    {
        $pet = $this->makePet();
        $this->actingAs($this->makeUser(Role::Recepcionista))->post("/mascotas/{$pet->id}/fotos", ['photo' => UploadedFile::fake()->image('a.jpg', 300, 300)]);
        $photo = PetPhoto::query()->sole();
        $vet = $this->makeUser(Role::Veterinario);

        $this->actingAs($vet)->post("/mascotas/{$pet->id}/fotos", ['photo' => UploadedFile::fake()->image('b.jpg')])->assertForbidden();
        $this->patch("/mascotas/{$pet->id}/fotos/{$photo->id}/principal")->assertForbidden();
        $this->delete("/mascotas/{$pet->id}/fotos/{$photo->id}")->assertForbidden();
        $this->get("/mascotas/{$pet->id}/fotos/{$photo->id}")->assertOk()->assertHeader('Content-Type', 'image/webp');
        $this->assertSame(1, PetPhoto::query()->count());
    }

    public function test_upload_rejects_non_images_oversized_files_inactive_pets_and_more_than_twelve_photos(): void
    {
        $pet = $this->makePet();
        $receptionist = $this->makeUser(Role::Recepcionista);
        $this->actingAs($receptionist);

        $this->post("/mascotas/{$pet->id}/fotos", ['photo' => UploadedFile::fake()->create('doc.pdf', 10, 'application/pdf')])->assertSessionHasErrors('photo');
        $this->post("/mascotas/{$pet->id}/fotos", ['photo' => UploadedFile::fake()->image('big.jpg')->size(10241)])->assertSessionHasErrors('photo');

        PetPhoto::factory()->count(12)->for($pet)->create();
        $this->post("/mascotas/{$pet->id}/fotos", ['photo' => UploadedFile::fake()->image('extra.jpg')])
            ->assertSessionHasErrors(['photo' => 'La mascota ya tiene el máximo de 12 fotos.']);

        $deceased = $this->makePet(['status' => PetStatus::Fallecido]);
        $this->post("/mascotas/{$deceased->id}/fotos", ['photo' => UploadedFile::fake()->image('a.jpg')])
            ->assertSessionHasErrors(['photo' => 'Solo se pueden agregar fotos a mascotas activas.']);
        $this->assertSame(12, PetPhoto::query()->count());
    }

    public function test_photo_must_belong_to_the_pet_in_the_url(): void
    {
        $pet = $this->makePet();
        $otherPhoto = PetPhoto::factory()->for($this->makePet())->create();

        $this->actingAs($this->makeUser(Role::Administrador))->get("/mascotas/{$pet->id}/fotos/{$otherPhoto->id}")->assertNotFound();
        $this->delete("/mascotas/{$pet->id}/fotos/{$otherPhoto->id}")->assertNotFound();
    }

    public function test_owner_page_lists_each_pet_photos_with_primary_first(): void
    {
        $pet = $this->makePet();
        $other = PetPhoto::factory()->for($pet)->create(['is_primary' => false]);
        $primary = PetPhoto::factory()->for($pet)->create(['is_primary' => true]);

        $this->actingAs($this->makeUser(Role::Veterinario))->get("/propietarios/{$pet->owner_id}")
            ->assertInertia(fn (Assert $page) => $page
                ->where('pets.0.photos.0.id', $primary->id)
                ->where('pets.0.photos.0.is_primary', true)
                ->where('pets.0.photos.0.url', "/mascotas/{$pet->id}/fotos/{$primary->id}")
                ->where('pets.0.photos.1.id', $other->id)
                ->where('pets.0.primary_photo_url', "/mascotas/{$pet->id}/fotos/{$primary->id}"));
    }

    private function makeUser(Role $role): User
    {
        return User::factory()->create(['role' => $role]);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    private function makePet(array $attributes = []): Pet
    {
        return Pet::factory()->for(Owner::factory())->create($attributes);
    }
}
