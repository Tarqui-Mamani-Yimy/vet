<!doctype html>
<html lang="es">
<body style="margin:0;padding:24px;background:#f9f9ff;font-family:Arial,Helvetica,sans-serif;color:#111c2d;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:12px;">
        <tr>
            <td style="padding:24px 32px;background:#005c55;border-radius:12px 12px 0 0;color:#ffffff;">
                <p style="margin:0;font-size:18px;font-weight:bold;">{{ $clinic['name'] }}</p>
                @if ($clinic['address'] || $clinic['phone'])
                    <p style="margin:4px 0 0;font-size:13px;color:#c5f3ea;">{{ collect([$clinic['address'], $clinic['phone'] ? 'Tel. '.$clinic['phone'] : null])->filter()->implode(' · ') }}</p>
                @endif
            </td>
        </tr>
        <tr>
            <td style="padding:28px 32px;font-size:15px;line-height:1.55;">
                @yield('content')
            </td>
        </tr>
        <tr>
            <td style="padding:16px 32px 24px;font-size:12px;line-height:1.5;color:#6e7977;border-top:1px solid #dee8ff;">
                Recibes este correo porque eres el propietario registrado de la mascota en {{ $clinic['name'] }}. Ante cualquier duda, comunícate con la clínica.
            </td>
        </tr>
    </table>
</body>
</html>
