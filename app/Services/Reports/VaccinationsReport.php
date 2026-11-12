<?php

namespace App\Services\Reports;

use App\Models\VaccineApplication;
use Illuminate\Database\Eloquent\Builder;

class VaccinationsReport
{
    /** @return array{columns:array,rows:array,totals:array,groups:array} */
    public function make(array $filters): array
    {
        $query = VaccineApplication::query()->whereBetween('applied_at', [$filters['from'], $filters['to']])->with(['pet', 'vaccine', 'vet']);
        if (! empty($filters['species'])) {
            $query->whereHas('pet', fn (Builder $q) => $q->where('species', $filters['species']));
        }
        if (! empty($filters['product_type'])) {
            $query->whereHas('vaccine', fn (Builder $q) => $q->where('product_type', $filters['product_type']));
        }
        $applications = $query->orderBy('applied_at')->get();
        $rows = $applications->map(fn (VaccineApplication $a): array => ['date' => $a->applied_at->toDateString(), 'pet_name' => $a->pet->name,
            'species' => $a->pet->species->label(), 'vaccine_name' => $a->vaccine->name, 'lot_number' => $a->lot_number, 'vet_name' => $a->vet->name, 'doses' => 1])->all();
        $groups = $applications->groupBy(fn ($a): string => $a->vaccine->name.'|'.$a->pet->species->label())->map(fn ($items): array => [
            'vaccine_name' => $items->first()->vaccine->name, 'species' => $items->first()->pet->species->label(), 'doses' => $items->count(),
        ])->values()->all();

        return ['columns' => [['key' => 'date', 'label' => 'Fecha'], ['key' => 'pet_name', 'label' => 'Paciente'], ['key' => 'species', 'label' => 'Especie'], ['key' => 'vaccine_name', 'label' => 'Vacuna'], ['key' => 'lot_number', 'label' => 'Lote'], ['key' => 'vet_name', 'label' => 'Veterinario'], ['key' => 'doses', 'label' => 'Dosis']],
            'rows' => $rows, 'totals' => [['label' => 'Dosis aplicadas', 'value' => count($rows)]],
            'groups' => [['label' => 'Dosis por vacuna y especie', 'rows' => array_map(fn ($group): array => ['label' => $group['vaccine_name'].' — '.$group['species'], 'count' => $group['doses']], $groups)]]];
    }
}
