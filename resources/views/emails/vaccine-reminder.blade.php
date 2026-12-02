@extends('emails.layouts.owner')

@section('content')
    <p style="margin:0 0 16px;">Hola, {{ $owner->full_name }}:</p>
    <p style="margin:0 0 20px;">Te recordamos que a <strong>{{ $pet->name }}</strong> le corresponde la siguiente dosis:</p>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #dee8ff;border-radius:10px;font-size:14px;">
        @foreach ($dueApplications as $application)
            <tr>
                <td style="padding:12px 18px;{{ $loop->last ? '' : 'border-bottom:1px solid #dee8ff;' }}"><strong>{{ $application->vaccine->name }}</strong></td>
                <td style="padding:12px 18px;text-align:right;{{ $loop->last ? '' : 'border-bottom:1px solid #dee8ff;' }}">{{ $application->next_dose_date->format('d/m/Y') }}@if ($application->next_dose_date->isPast() && ! $application->next_dose_date->isToday()) <strong style="color:#ba1a1a;">(vencida)</strong>@endif</td>
            </tr>
        @endforeach
    </table>

    <p style="margin:20px 0 0;">Comunícate con la clínica para agendar la cita. Mantener el esquema al día protege a {{ $pet->name }} y a tu familia.</p>
@endsection
