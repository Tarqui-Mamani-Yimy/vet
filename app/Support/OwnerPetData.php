<?php

namespace App\Support;

use App\Models\Owner;
use App\Models\Pet;
use App\Models\PetPhoto;

class OwnerPetData
{
    /** @return array<string, mixed> */
    public static function ownerData(Owner $owner): array
    {
        return [
            'id' => $owner->id,
            'ci' => $owner->ci,
            'first_name' => $owner->first_name,
            'last_name' => $owner->last_name,
            'full_name' => $owner->full_name,
            'phone' => $owner->phone,
            'address' => $owner->address,
            'email' => $owner->email,
            'pets_count' => $owner->pets_count ?? $owner->pets()->count(),
        ];
    }

    /** @return array<string, mixed> */
    public static function petData(Pet $pet, bool $includeCurrentWeight = false): array
    {
        return [
            'id' => $pet->id,
            'owner_id' => $pet->owner_id,
            'name' => $pet->name,
            'species' => $pet->species->value,
            'species_label' => $pet->species->label(),
            'breed' => $pet->breed,
            'sex' => $pet->sex->value,
            'sex_label' => $pet->sex->label(),
            'birth_date' => $pet->birth_date->toDateString(),
            'age_label' => $pet->age_label,
            'color' => $pet->color,
            'distinguishing_marks' => $pet->distinguishing_marks,
            'is_sterilized' => $pet->is_sterilized,
            'status' => $pet->status->value,
            'status_label' => $pet->status->label(),
            'status_reason' => $pet->status_reason,
            'status_date' => $pet->status_date?->toDateString(),
            ...($includeCurrentWeight ? ['current_weight' => $pet->current_weight] : []),
            ...($pet->relationLoaded('photos') ? self::photoData($pet) : []),
        ];
    }

    /**
     * @return array{photos: list<array{id: int, url: string, is_primary: bool, width: int, height: int}>, primary_photo_url: string|null}
     */
    private static function photoData(Pet $pet): array
    {
        $photos = $pet->photos->sortByDesc(fn (PetPhoto $photo): array => [$photo->is_primary, $photo->id])->values()
            ->map(fn (PetPhoto $photo): array => ['id' => $photo->id, 'url' => $photo->url(), 'is_primary' => $photo->is_primary, 'width' => $photo->width, 'height' => $photo->height])
            ->all();

        return ['photos' => $photos, 'primary_photo_url' => collect($photos)->firstWhere('is_primary', true)['url'] ?? null];
    }
}
