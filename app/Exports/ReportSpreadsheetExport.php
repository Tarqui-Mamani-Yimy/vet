<?php

namespace App\Exports;

use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\WithHeadings;

class ReportSpreadsheetExport implements FromArray, WithHeadings
{
    public function __construct(private readonly array $columns, private readonly array $rows, private readonly array $totals, private readonly ?string $message = null) {}

    public function headings(): array
    {
        return array_map(fn (array $column): string => $column['label'], $this->columns);
    }

    public function array(): array
    {
        $rows = $this->rows === [] && $this->message
            ? [[$this->message]]
            : array_map(fn (array $row): array => array_map(fn (array $column) => $row[$column['key']] ?? null, $this->columns), $this->rows);
        if ($this->totals !== []) {
            $totalRow = ['Totales'];
            foreach ($this->totals as $total) {
                $totalRow[] = $total['label'].': '.$total['value'];
            }
            $rows[] = array_slice([...$totalRow, ...array_fill(0, count($this->columns), null)], 0, count($this->columns));
        }

        return $rows;
    }
}
