<?php

namespace App\Http\Requests;

use App\Enums\PetStatus;
use App\Models\Pet;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class StorePetPhotoRequest extends FormRequest
{
    public const MAX_PHOTOS_PER_PET = 12;

    public function authorize(): bool
    {
        return $this->user()?->can('update', $this->route('pet')) ?? false;
    }

    public function rules(): array
    {
        return [
            'photo' => ['required', 'file', 'image', 'mimes:jpeg,png,webp', 'max:10240'],
        ];
    }

    /**
     * @return array<int, callable(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                /** @var Pet $pet */
                $pet = $this->route('pet');
                if ($pet->status !== PetStatus::Activo) {
                    $validator->errors()->add('photo', 'Solo se pueden agregar fotos a mascotas activas.');
                } elseif ($pet->photos()->count() >= self::MAX_PHOTOS_PER_PET) {
                    $validator->errors()->add('photo', 'La mascota ya tiene el máximo de '.self::MAX_PHOTOS_PER_PET.' fotos.');
                }
            },
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'photo.max' => 'La foto no puede superar los 10 MB.',
            'photo.image' => 'El archivo debe ser una imagen JPG, PNG o WebP.',
            'photo.mimes' => 'El archivo debe ser una imagen JPG, PNG o WebP.',
        ];
    }
}
