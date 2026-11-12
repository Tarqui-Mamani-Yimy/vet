<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="utf-8">
    <style>
        @page { margin: 24px; }
        body { font-family: DejaVu Sans, sans-serif; font-size: 9px; color: #20252b; }
        header { border-bottom: 1px solid #9aa2aa; padding-bottom: 10px; margin-bottom: 14px; }
        header img { max-width: 95px; max-height: 55px; float: right; }
        h1 { font-size: 18px; margin: 0 0 4px; }
        table { width: 100%; border-collapse: collapse; margin-top: 10px; }
        th, td { border: 1px solid #c9ced3; padding: 5px; text-align: left; vertical-align: top; }
        th { background: #edf0f2; }
        .totals { width: 50%; margin-left: auto; }
        .message { margin: 18px 0; font-size: 12px; font-weight: bold; }
        .muted { color: #5f6872; }
    </style>
</head>
<body>
    <header>
        @if (!empty($clinic['logo_url'])) <img src="{{ $clinic['logo_url'] }}" alt="Logo de la clínica"> @endif
        <h1>{{ $clinic['name'] }}</h1>
        @php
            $clinicDetails = array_filter([
                filled($clinic['nit'] ?? null) ? 'NIT: '.$clinic['nit'] : null,
                $clinic['address'] ?? null,
                $clinic['phone'] ?? null,
            ], fn ($detail) => filled($detail));
        @endphp
        @if ($clinicDetails !== [])
            <div>{{ implode(' · ', $clinicDetails) }}</div>
        @endif
    </header>
    <h1>{{ $title }}</h1>
    <p class="muted">Periodo: {{ $filters['from'] }} a {{ $filters['to'] }}</p>
    @if (!empty($filterSummary))
        <p class="muted">Filtros: @foreach ($filterSummary as $label => $value) {{ $label }}: {{ $value }}@if (!$loop->last) · @endif @endforeach</p>
    @endif
    @if ($message) <p class="message">{{ $message }}</p> @endif
    <table>
        <thead><tr>@foreach ($report['columns'] as $column)<th>{{ $column['label'] }}</th>@endforeach</tr></thead>
        <tbody>@foreach ($report['rows'] as $row)<tr>@foreach ($report['columns'] as $column)<td>{{ $row[$column['key']] ?? '' }}</td>@endforeach</tr>@endforeach</tbody>
    </table>
    @if ($report['totals'] !== [])
        <table class="totals"><tbody>@foreach ($report['totals'] as $total)<tr><th>{{ $total['label'] }}</th><td>{{ $total['value'] }}</td></tr>@endforeach</tbody></table>
    @endif
</body>
</html>
