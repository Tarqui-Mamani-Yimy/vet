<?php

namespace App\Http\Controllers;

use App\Models\Owner;
use App\Models\Pet;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SearchController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $validated = $request->validate(['q' => ['required', 'string', 'min:2', 'max:255']]);
        $term = $validated['q'];
        $pattern = '%'.addcslashes($term, '\\%_').'%';
        $owners = Owner::query()
            ->withCount('pets')
            ->where(fn ($query) => $query->whereRaw("ci LIKE ? ESCAPE '\\'", [$pattern])
                ->orWhereRaw("first_name LIKE ? ESCAPE '\\'", [$pattern])
                ->orWhereRaw("last_name LIKE ? ESCAPE '\\'", [$pattern])
                ->orWhereRaw("CONCAT(first_name, ' ', last_name) LIKE ? ESCAPE '\\'", [$pattern])
                ->orWhereRaw("phone LIKE ? ESCAPE '\\'", [$pattern]))
            ->limit(10)->get()
            ->map(fn (Owner $owner): array => [
                'id' => $owner->id, 'ci' => $owner->ci, 'full_name' => $owner->full_name,
                'phone' => $owner->phone, 'pets_count' => $owner->pets_count,
            ]);
        $pets = Pet::query()->with('owner')
            ->whereRaw("name LIKE ? ESCAPE '\\'", [$pattern])
            ->limit(10)->get()
            ->map(fn (Pet $pet): array => [
                'id' => $pet->id, 'name' => $pet->name, 'species_label' => $pet->species->label(),
                'status' => $pet->status->value,
                'owner' => ['id' => $pet->owner->id, 'full_name' => $pet->owner->full_name],
            ]);

        return response()->json(['owners' => $owners, 'pets' => $pets]);
    }
}
