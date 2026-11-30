<?php

namespace App\Http\Controllers;

use App\Enums\AuditAction;
use App\Enums\Sex;
use App\Enums\Species;
use App\Http\Requests\StoreOwnerRequest;
use App\Http\Requests\UpdateOwnerRequest;
use App\Models\Owner;
use App\Services\AuditLogger;
use App\Support\OwnerPetData;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OwnerController extends Controller
{
    public function index(Request $request): Response
    {
        $query = trim((string) $request->query('q', ''));
        $owners = Owner::query()
            ->withCount('pets')
            ->when($query !== '', fn ($builder) => $builder->where(fn ($builder) => $builder
                ->where('ci', 'like', "%{$query}%")
                ->orWhere('first_name', 'like', "%{$query}%")
                ->orWhere('last_name', 'like', "%{$query}%")
                ->orWhereRaw("CONCAT(first_name, ' ', last_name) LIKE ?", ["%{$query}%"])
                ->orWhere('phone', 'like', "%{$query}%")))
            ->orderBy('last_name')->orderBy('first_name')->paginate(15)->withQueryString()
            ->through(fn (Owner $owner): array => OwnerPetData::ownerData($owner));

        return Inertia::render('Directorio', [
            'owners' => $owners,
            'filters' => ['q' => $query],
            'species' => $this->options(Species::cases()),
            'sexes' => $this->options(Sex::cases()),
        ]);
    }

    public function show(Owner $owner): Response
    {
        $owner->load(['pets.medicalRecord', 'pets.photos'])->loadCount('pets');

        return Inertia::render('Propietarios/Show', [
            'owner' => OwnerPetData::ownerData($owner),
            'pets' => $owner->pets->map(fn ($pet): array => OwnerPetData::petData($pet))->values(),
            'species' => $this->options(Species::cases()),
            'sexes' => $this->options(Sex::cases()),
        ]);
    }

    public function store(StoreOwnerRequest $request, AuditLogger $auditLogger): RedirectResponse
    {
        $owner = Owner::query()->create($request->validated());
        $auditLogger->log($request->user(), 'propietarios', AuditAction::Create, 'Registró un propietario.', newValues: $owner->only(['ci', 'first_name', 'last_name', 'phone']));

        return to_route('owners.show', $owner)->with('success', 'Propietario registrado correctamente.');
    }

    public function update(UpdateOwnerRequest $request, Owner $owner, AuditLogger $auditLogger): RedirectResponse
    {
        $oldValues = $owner->only(['ci', 'first_name', 'last_name', 'phone', 'address', 'email']);
        $owner->update($request->validated());
        $auditLogger->log($request->user(), 'propietarios', AuditAction::Update, 'Actualizó un propietario.', $oldValues, $owner->only(['ci', 'first_name', 'last_name', 'phone', 'address', 'email']));

        return back()->with('success', 'Propietario actualizado correctamente.');
    }

    /** @param list<Species|Sex> $enums
     * @return list<array{value:string,label:string}>
     */
    private function options(array $enums): array
    {
        return array_map(fn ($enum): array => ['value' => $enum->value, 'label' => $enum->label()], $enums);
    }
}
