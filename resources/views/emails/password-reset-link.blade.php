<!doctype html>
<html lang="es">
<body style="margin:0;padding:24px;background:#f9f9ff;font-family:Arial,Helvetica,sans-serif;color:#111c2d;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:12px;">
        <tr>
            <td style="padding:32px;">
                <p style="margin:0 0 8px;font-size:18px;font-weight:bold;">VetCare OS</p>
                <p style="margin:0 0 16px;font-size:15px;line-height:1.5;">Recibimos una solicitud para restablecer la contraseña de tu cuenta.</p>
                <p style="margin:0 0 24px;">
                    <a href="{{ $url }}" style="display:inline-block;padding:12px 20px;border-radius:10px;background:#005c55;color:#ffffff;font-weight:bold;text-decoration:none;">Restablecer contraseña</a>
                </p>
                <p style="margin:0 0 8px;font-size:13px;line-height:1.5;color:#3e4947;">El enlace vence en 15 minutos y solo puede usarse una vez.</p>
                <p style="margin:0 0 8px;font-size:13px;line-height:1.5;color:#3e4947;">Si el botón no funciona, copia esta dirección en tu navegador:<br><span style="word-break:break-all;">{{ $url }}</span></p>
                <p style="margin:16px 0 0;font-size:13px;line-height:1.5;color:#3e4947;">Si no solicitaste este cambio, ignora este correo: tu contraseña sigue siendo la misma.</p>
            </td>
        </tr>
    </table>
</body>
</html>
