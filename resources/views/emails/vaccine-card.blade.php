@extends('emails.layouts.owner')

@section('content')
    <p style="margin:0 0 16px;">Hola, {{ $owner->full_name }}:</p>
    <p style="margin:0 0 20px;">Este es el carnet de vacunas de <strong>{{ $pet->name }}</strong> ({{ $pet->species->label() }}{{ $pet->breed ? ', '.$pet->breed : '' }}).</p>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #dee8ff;border-radius:10px;font-size:13px;border-collapse:separate;">
        <tr style="background:#f0f3ff;color:#3e4947;">
            <th align="left" style="padding:10px 12px;">Vacuna</th>
            <th align="left" style="padding:10px 12px;">Aplicada</th>
            <th align="left" style="padding:10px 12px;">Dosis</th>
            <th align="left" style="padding:10px 12px;">Lote</th>
            <th align="left" style="padding:10px 12px;">Próxima dosis</th>
        </tr>
        @foreach ($applications as $application)
            <tr>
                <td style="padding:10px 12px;border-top:1px solid #dee8ff;"><strong>{{ $application->vaccine->name }}</strong></td>
                <td style="padding:10px 12px;border-top:1px solid #dee8ff;">{{ $application->applied_at->format('d/m/Y') }}</td>
                <td style="padding:10px 12px;border-top:1px solid #dee8ff;">{{ $application->dose_number }}</td>
                <td style="padding:10px 12px;border-top:1px solid #dee8ff;">{{ $application->lot_number ?: '—' }}</td>
                <td style="padding:10px 12px;border-top:1px solid #dee8ff;">{{ $application->next_dose_date?->format('d/m/Y') ?? 'Esquema completo' }}</td>
            </tr>
        @endforeach
    </table>

    <p style="margin:20px 0 0;font-size:13px;color:#3e4947;">Guarda este correo: te sirve como respaldo del esquema de vacunación de {{ $pet->name }}.</p>
@endsection
