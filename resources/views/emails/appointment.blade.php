@extends('emails.layouts.owner')

@section('content')
    <p style="margin:0 0 16px;">Hola, {{ $owner->full_name }}:</p>
    <p style="margin:0 0 20px;">{{ $intro }}</p>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #dee8ff;border-radius:10px;font-size:14px;">
        <tr><td style="padding:16px 18px;">
            <p style="margin:0;font-size:20px;font-weight:bold;">{{ $date }} · {{ $time }}</p>
            <table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:12px;font-size:14px;">
                <tr><td style="padding:3px 16px 3px 0;color:#3e4947;">Paciente</td><td style="padding:3px 0;font-weight:bold;">{{ $petName }}</td></tr>
                <tr><td style="padding:3px 16px 3px 0;color:#3e4947;">Veterinario</td><td style="padding:3px 0;">{{ $vetName }}</td></tr>
                @if ($reason)
                    <tr><td style="padding:3px 16px 3px 0;color:#3e4947;">Motivo</td><td style="padding:3px 0;">{{ $reason }}</td></tr>
                @endif
            </table>
        </td></tr>
    </table>

    <p style="margin:20px 0 0;font-size:13px;color:#3e4947;">Te pedimos llegar unos minutos antes. Si no puedes asistir, avísanos para reprogramar la cita.</p>
@endsection
