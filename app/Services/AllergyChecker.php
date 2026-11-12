<?php

namespace App\Services;

use App\Enums\BackgroundType;
use App\Models\Pet;
use Illuminate\Support\Str;

class AllergyChecker
{
    /** @return array{matched: bool, allergies: list<string>} */
    public function check(Pet $pet, ?string $ingredient): array
    {
        if (blank($ingredient)) {
            return ['matched' => false, 'allergies' => []];
        }

        $needle = Str::lower(Str::ascii($ingredient));
        $allergies = $pet->backgroundEntries()->where('type', BackgroundType::Alergia->value)->orderBy('id')
            ->pluck('description')->filter(function (string $description) use ($needle): bool {
                $normalizedDescription = Str::lower(Str::ascii($description));
                if (str_contains($normalizedDescription, $needle) || str_contains($needle, $normalizedDescription)) {
                    return true;
                }

                preg_match_all('/[a-z]+/', $needle, $words);

                foreach ($words[0] as $word) {
                    if (strlen($word) >= 5 && preg_match('/\\b'.preg_quote($word, '/').'\\b/', $normalizedDescription) === 1) {
                        return true;
                    }
                }

                return false;
            })
            ->values()->all();

        return ['matched' => $allergies !== [], 'allergies' => $allergies];
    }
}
