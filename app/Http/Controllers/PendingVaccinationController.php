<?php

namespace App\Http\Controllers;

use App\Enums\PetStatus;
use App\Enums\Species;
use App\Models\Pet;
use App\Services\VaccineAlertService;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PendingVaccinationController extends Controller
{
    public function index(Request $request, VaccineAlertService $alertService): Response
    {
        $filters = $request->validate([
            'from' => ['nullable', 'date'],
            'to' => ['nullable', 'date', 'after_or_equal:from'],
            'species' => ['nullable', Rule::enum(Species::class)],
        ]);
        $from = $filters['from'] ?? null;
        $to = $filters['to'] ?? now()->addDays(30)->toDateString();
        $items = Pet::query()->where('status', PetStatus::Activo)
            ->whereHas('vaccineApplications', fn ($query) => $query->whereNotNull('next_dose_date'))
            ->with('owner')->get()
            ->flatMap(function (Pet $pet) use ($alertService, $from, $to, $filters): array {
                if (isset($filters['species']) && $pet->species->value !== $filters['species']) {
                    return [];
                }

                $pet->owner->loadCount('pets');

                return array_map(function (array $alert) use ($pet): array {
                    return [
                        'pet' => ['id' => $pet->id, 'name' => $pet->name, 'species_label' => $pet->species->label()],
                        'owner' => [
                            'id' => $pet->owner->id,
                            'full_name' => $pet->owner->full_name,
                            'phone' => $pet->owner->phone,
                            'email' => $pet->owner->email,
                        ],
                        'vaccine_name' => $alert['vaccine_name'],
                        'next_dose_date' => $alert['next_dose_date'],
                        'status' => $alert['status'],
                        'status_label' => $alert['status_label'],
                        'days' => $alert['days'],
                        'reminder_sent_at' => $alert['reminder_sent_at'],
                    ];
                }, array_filter($alertService->forPet($pet), fn (array $alert): bool => ($from === null || $alert['next_dose_date'] >= $from) && $alert['next_dose_date'] <= $to
                ));
            })->sortBy('next_dose_date')->values()->all();

        return Inertia::render('Vacunas/Pendientes', [
            'items' => $items,
            'filters' => ['from' => $from, 'to' => $to, 'species' => $filters['species'] ?? null],
            'species' => $this->speciesOptions(),
            'message' => $items === [] ? 'No existen vacunas pendientes en el periodo seleccionado' : null,
        ]);
    }

    /** @return list<array{value: string, label: string}> */
    private function speciesOptions(): array
    {
        return array_map(fn (Species $species): array => ['value' => $species->value, 'label' => $species->label()], Species::cases());
    }
}
