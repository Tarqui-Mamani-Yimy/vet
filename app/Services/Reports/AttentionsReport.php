<?php

namespace App\Services\Reports;

use App\Enums\ConsultationStatus;
use App\Models\Consultation;
use Illuminate\Database\Eloquent\Builder;

class AttentionsReport
{
    /** @return array{columns:array,rows:array,totals:array,groups:array} */
    public function make(array $filters): array
    {
        $query = Consultation::query()->where('status', ConsultationStatus::Cerrada)
            ->whereDate('closed_at', '>=', $filters['from'])->whereDate('closed_at', '<=', $filters['to'])
            ->with(['pet.owner', 'vet', 'charge.items']);
        if (! empty($filters['vet_id'])) {
            $query->where('vet_id', $filters['vet_id']);
        }
        if (! empty($filters['species'])) {
            $query->whereHas('pet', fn (Builder $q) => $q->where('species', $filters['species']));
        }
        if (! empty($filters['service_id'])) {
            $query->whereHas('charge.items', fn (Builder $q) => $q->where('service_id', $filters['service_id']));
        }
        $consultations = $query->orderBy('closed_at')->get();
        $rows = $consultations->map(fn (Consultation $c): array => [
            'consultation_id' => $c->id, 'date' => $c->closed_at?->toDateString(), 'pet_name' => $c->pet->name,
            'species' => $c->pet->species->label(), 'owner_name' => $c->pet->owner->full_name, 'vet_name' => $c->vet->name,
            'reason' => $c->reason, 'diagnosis' => $c->diagnosis, 'services' => $c->charge?->items->pluck('service_name')->unique()->implode(', '),
            'charged_total' => $c->charge?->total, 'paid_total' => $c->charge?->paid_total,
            'payment_status' => $c->payment_status->label(),
        ])->all();
        $byVet = $consultations->groupBy('vet_id')->map(fn ($rows, $id): array => ['label' => $rows->first()->vet->name, 'count' => $rows->count()])->values()->all();

        return ['columns' => $this->columns(), 'rows' => $rows, 'totals' => [
            ['label' => 'Atenciones', 'value' => count($rows)],
            ['label' => 'Total cobrado', 'value' => number_format((float) $consultations->sum(fn ($c) => $c->charge?->total ?? 0), 2, '.', '')],
            ['label' => 'Total pagado', 'value' => number_format((float) $consultations->sum(fn ($c) => $c->charge?->paid_total ?? 0), 2, '.', '')],
        ], 'groups' => [['label' => 'Atenciones por veterinario', 'rows' => $byVet]]];
    }

    private function columns(): array
    {
        return array_map(fn ($key, $label): array => ['key' => $key, 'label' => $label],
            ['date', 'pet_name', 'species', 'owner_name', 'vet_name', 'reason', 'diagnosis', 'services', 'charged_total', 'paid_total', 'payment_status'],
            ['Fecha', 'Paciente', 'Especie', 'Propietario', 'Veterinario', 'Motivo', 'Diagnóstico', 'Servicios', 'Total cobrado', 'Total pagado', 'Estado de pago']);
    }
}
