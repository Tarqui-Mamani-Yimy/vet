<?php

namespace App\Services\Reports;

use App\Models\ChargeItem;
use Illuminate\Support\Facades\DB;

class ServicesReport
{
    /** @return array{columns:array,rows:array,totals:array,groups:array} */
    public function make(array $filters): array
    {
        $query = ChargeItem::query()->join('charges', 'charges.id', '=', 'charge_items.charge_id')
            ->join('consultations', 'consultations.id', '=', 'charges.consultation_id')
            ->whereDate('charges.created_at', '>=', $filters['from'])->whereDate('charges.created_at', '<=', $filters['to']);
        if (! empty($filters['vet_id'])) {
            $query->where('consultations.vet_id', $filters['vet_id']);
        }
        if (! empty($filters['service_id'])) {
            $query->where('charge_items.service_id', $filters['service_id']);
        }
        if (! empty($filters['species'])) {
            $query->join('pets', 'pets.id', '=', 'consultations.pet_id')->where('pets.species', $filters['species']);
        }
        $rows = (clone $query)->select('charge_items.service_name')->selectRaw('SUM(charge_items.quantity) as quantity, SUM(charge_items.line_total) as revenue')
            ->groupBy('charge_items.service_name')->orderBy('charge_items.service_name')->get()->map(fn ($row): array => [
                'service_name' => $row->service_name, 'quantity' => (int) $row->quantity, 'revenue' => number_format((float) $row->revenue, 2, '.', ''),
            ])->all();
        $discountQuery = DB::table('charges')->join('consultations', 'consultations.id', '=', 'charges.consultation_id')
            ->whereDate('charges.created_at', '>=', $filters['from'])->whereDate('charges.created_at', '<=', $filters['to']);
        if (! empty($filters['vet_id'])) {
            $discountQuery->where('consultations.vet_id', $filters['vet_id']);
        }
        if (! empty($filters['species'])) {
            $discountQuery->join('pets', 'pets.id', '=', 'consultations.pet_id')->where('pets.species', $filters['species']);
        }
        if (! empty($filters['service_id'])) {
            $discountQuery->whereExists(fn ($q) => $q->selectRaw('1')->from('charge_items')->whereColumn('charge_items.charge_id', 'charges.id')->where('charge_items.service_id', $filters['service_id']));
        }

        return ['columns' => [['key' => 'service_name', 'label' => 'Servicio'], ['key' => 'quantity', 'label' => 'Cantidad'], ['key' => 'revenue', 'label' => 'Importe']],
            'rows' => $rows, 'totals' => [
                ['label' => 'Cantidad total', 'value' => array_sum(array_column($rows, 'quantity'))],
                ['label' => 'Importe total', 'value' => number_format(array_sum(array_map(fn ($row) => (float) $row['revenue'], $rows)), 2, '.', '')],
                ['label' => 'Descuentos', 'value' => number_format((float) $discountQuery->sum('charges.discount_amount'), 2, '.', '')],
            ], 'groups' => []];
    }
}
