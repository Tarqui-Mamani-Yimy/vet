@extends('emails.layouts.owner')

@section('content')
    <p style="margin:0 0 16px;">Hola, {{ $owner->full_name }}:</p>
    <p style="margin:0 0 20px;">Te enviamos el comprobante N.º <strong>{{ $number }}</strong> por la atención de <strong>{{ $receipt['pet']['name'] }}</strong>.</p>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #dee8ff;border-radius:10px;font-size:14px;border-collapse:separate;">
        <tr style="background:#f0f3ff;color:#3e4947;font-size:13px;">
            <th align="left" style="padding:10px 14px;">Servicio</th>
            <th align="right" style="padding:10px 14px;">Cant.</th>
            <th align="right" style="padding:10px 14px;">Importe</th>
        </tr>
        @foreach ($receipt['items'] as $item)
            <tr>
                <td style="padding:10px 14px;border-top:1px solid #dee8ff;">{{ $item['service_name'] }}</td>
                <td align="right" style="padding:10px 14px;border-top:1px solid #dee8ff;">{{ $item['quantity'] }}</td>
                <td align="right" style="padding:10px 14px;border-top:1px solid #dee8ff;">{{ $money($item['line_total']) }}</td>
            </tr>
        @endforeach
        @if ((float) $receipt['discount_amount'] > 0)
            <tr><td colspan="2" style="padding:8px 14px;border-top:1px solid #dee8ff;color:#3e4947;">Descuento{{ $receipt['discount_reason'] ? ' ('.$receipt['discount_reason'].')' : '' }}</td><td align="right" style="padding:8px 14px;border-top:1px solid #dee8ff;">− {{ $money($receipt['discount_amount']) }}</td></tr>
        @endif
        <tr><td colspan="2" style="padding:10px 14px;border-top:1px solid #dee8ff;font-weight:bold;">Total</td><td align="right" style="padding:10px 14px;border-top:1px solid #dee8ff;font-weight:bold;">{{ $money($receipt['total']) }}</td></tr>
    </table>

    <p style="margin:20px 0 8px;font-weight:bold;">Pagos registrados</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;">
        @foreach ($receipt['payments'] as $payment)
            <tr>
                <td style="padding:4px 0;color:#3e4947;">{{ \Illuminate\Support\Carbon::parse($payment['paid_at'])->format('d/m/Y H:i') }} · {{ $payment['method_label'] }}</td>
                <td align="right" style="padding:4px 0;">{{ $money($payment['amount']) }}</td>
            </tr>
            @if ($payment['cash_received'] !== null)
                <tr>
                    <td style="padding:0 0 4px 12px;font-size:13px;color:#6e7977;">Recibido {{ $money($payment['cash_received']) }} · Cambio</td>
                    <td align="right" style="padding:0 0 4px;font-size:13px;color:#6e7977;">{{ $money($payment['change']) }}</td>
                </tr>
            @endif
        @endforeach
        <tr>
            <td style="padding:8px 0 0;font-weight:bold;border-top:1px solid #dee8ff;">{{ (float) $receipt['balance'] > 0 ? 'Saldo pendiente' : 'Pagado en su totalidad' }}</td>
            <td align="right" style="padding:8px 0 0;font-weight:bold;border-top:1px solid #dee8ff;">{{ (float) $receipt['balance'] > 0 ? $money($receipt['balance']) : '' }}</td>
        </tr>
    </table>
@endsection
