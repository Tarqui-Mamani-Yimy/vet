<?php

namespace App\Http\Controllers;

use App\Enums\AuditAction;
use App\Http\Requests\StorePetPhotoRequest;
use App\Models\Pet;
use App\Models\PetPhoto;
use App\Services\AuditLogger;
use App\Services\WebpImageConverter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\StreamedResponse;

class PetPhotoController extends Controller
{
    public function store(StorePetPhotoRequest $request, Pet $pet, WebpImageConverter $converter, AuditLogger $auditLogger): RedirectResponse
    {
        $image = $converter->convert($request->file('photo'));
        $path = 'pet-photos/'.$pet->id.'/'.Str::uuid().'.webp';
        Storage::disk('local')->put($path, $image['contents']);

        try {
            DB::transaction(function () use ($request, $pet, $image, $path, $auditLogger): void {
                $photo = $pet->photos()->create([
                    'uploaded_by' => $request->user()->id,
                    'path' => $path,
                    'width' => $image['width'],
                    'height' => $image['height'],
                    'size' => strlen($image['contents']),
                    'is_primary' => ! $pet->photos()->lockForUpdate()->where('is_primary', true)->exists(),
                ]);
                $auditLogger->log($request->user(), 'mascotas', AuditAction::PetPhotoUploaded, 'Agregó una foto a la mascota.',
                    newValues: ['pet_id' => $pet->id, 'photo_id' => $photo->id, 'is_primary' => $photo->is_primary]);
            });
        } catch (\Throwable $exception) {
            Storage::disk('local')->delete($path);
            throw $exception;
        }

        return back()->with('success', 'Foto agregada correctamente.');
    }

    public function show(Pet $pet, PetPhoto $photo): StreamedResponse
    {
        abort_unless($photo->pet_id === $pet->id && Storage::disk('local')->exists($photo->path), 404);

        return Storage::disk('local')->response($photo->path, null, [
            'Content-Type' => 'image/webp',
            'Cache-Control' => 'private, max-age=86400',
        ]);
    }

    public function setPrimary(Request $request, Pet $pet, PetPhoto $photo, AuditLogger $auditLogger): RedirectResponse
    {
        abort_unless($photo->pet_id === $pet->id, 404);
        Gate::authorize('update', $pet);

        DB::transaction(function () use ($request, $pet, $photo, $auditLogger): void {
            $previous = $pet->photos()->lockForUpdate()->where('is_primary', true)->first();
            if ($previous?->is($photo)) {
                return;
            }
            $previous?->update(['is_primary' => false]);
            $photo->update(['is_primary' => true]);
            $auditLogger->log($request->user(), 'mascotas', AuditAction::PetPhotoPrimaryChanged, 'Cambió la foto principal de la mascota.',
                ['photo_id' => $previous?->id], ['pet_id' => $pet->id, 'photo_id' => $photo->id]);
        });

        return back()->with('success', 'Foto principal actualizada.');
    }

    public function destroy(Request $request, Pet $pet, PetPhoto $photo, AuditLogger $auditLogger): RedirectResponse
    {
        abort_unless($photo->pet_id === $pet->id, 404);
        Gate::authorize('update', $pet);

        DB::transaction(function () use ($request, $pet, $photo, $auditLogger): void {
            $pet->photos()->lockForUpdate()->get();
            $photo->delete();
            if ($photo->is_primary) {
                $pet->photos()->latest('id')->first()?->update(['is_primary' => true]);
            }
            $auditLogger->log($request->user(), 'mascotas', AuditAction::PetPhotoDeleted, 'Eliminó una foto de la mascota.',
                ['pet_id' => $pet->id, 'photo_id' => $photo->id, 'was_primary' => $photo->is_primary]);
        });
        Storage::disk('local')->delete($photo->path);

        return back()->with('success', 'Foto eliminada.');
    }
}
