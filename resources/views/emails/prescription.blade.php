@extends('emails.layouts.owner')

@section('content')
    <p style="margin:0 0 16px;">Hola, {{ $owner->full_name }}:</p>
    <p style="margin:0 0 20px;">Te enviamos la receta indicada para <strong>{{ $pet->name }}</strong> por {{ $vet->name }} el {{ $issuedAt }}.</p>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #dee8ff;border-radius:10px;">
        <tr><td style="padding:16px 18px;">
            <p style="margin:0;font-size:17px;font-weight:bold;">{{ $treatment->medication_name }}</p>
            @if ($activeIngredient)
                <p style="margin:2px 0 0;font-size:13px;color:#3e4947;">Principio activo: {{ $activeIngredient }}</p>
            @endif
            <table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:14px;font-size:14px;">
                <tr><td style="padding:3px 16px 3px 0;color:#3e4947;">Dosis</td><td style="padding:3px 0;font-weight:bold;">{{ $dose }}</td></tr>
                <tr><td style="padding:3px 16px 3px 0;color:#3e4947;">Vía</td><td style="padding:3px 0;">{{ $route }}</td></tr>
                <tr><td style="padding:3px 16px 3px 0;color:#3e4947;">Frecuencia</td><td style="padding:3px 0;">{{ $treatment->frequency }}</td></tr>
                @if ($treatment->duration_days)
                    <tr><td style="padding:3px 16px 3px 0;color:#3e4947;">Duración</td><td style="padding:3px 0;">{{ $treatment->duration_days }} {{ $treatment->duration_days === 1 ? 'día' : 'días' }}</td></tr>
                @endif
            </table>
            @if ($treatment->instructions)
                <p style="margin:14px 0 0;font-size:14px;"><strong>Indicaciones:</strong> {{ $treatment->instructions }}</p>
            @endif
            @if ($treatment->allergy_confirmed)
                <p style="margin:14px 0 0;padding:10px 12px;border-radius:8px;background:#ffdad6;color:#93000a;font-size:13px;">El veterinario confirmó este medicamento pese a una alergia registrada. Ante cualquier reacción, suspende y consulta de inmediato.</p>
            @endif
        </td></tr>
    </table>

    <p style="margin:20px 0 0;font-size:13px;color:#3e4947;">No cambies la dosis ni suspendas el tratamiento sin consultar con la clínica.</p>
@endsection
