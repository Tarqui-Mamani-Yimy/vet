<?php

namespace App\Services;

use App\Enums\AuditAction;
use App\Enums\ConsultationStatus;
use App\Enums\PaymentMethod;
use App\Enums\PaymentStatus;
use App\Enums\Role;
use App\Models\CashSession;
use App\Models\Charge;
use App\Models\Consultation;
use App\Models\Payment;
use App\Models\Service;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class ChargeService
{
    public function create(array $data, User $cashier, AuditLogger $audit): Charge
    {
        return DB::transaction(function () use ($data, $cashier, $audit): Charge {
            $consultation = Consultation::query()->whereKey($data['consultation_id'])->lockForUpdate()->firstOrFail();
            if ($consultation->status !== ConsultationStatus::Cerrada || $consultation->charge()->exists()) {
                throw ValidationException::withMessages(['consultation_id' => 'La atención debe estar cerrada y no tener un cobro registrado.']);
            }
            $session = CashSession::query()->where('user_id', $cashier->id)->where('status', 'abierta')->lockForUpdate()->first();
            if (! $session) {
                throw ValidationException::withMessages(['cash' => 'Debe abrir la caja antes de registrar cobros.']);
            }
            $services = Service::query()->whereIn('id', collect($data['items'])->pluck('service_id'))->where('is_active', true)->get()->keyBy('id');
            if ($services->count() !== count($data['items'])) {
                throw ValidationException::withMessages(['items' => 'Seleccione servicios activos.']);
            }
            $items = [];
            $subtotal = 0;
            foreach ($data['items'] as $item) {
                $service = $services->get((int) $item['service_id']);
                $price = (int) round((float) $service->price * 100);
                $line = $price * (int) $item['quantity'];
                $subtotal += $line;
                $items[] = ['service_id' => $service->id, 'service_name' => $service->name, 'unit_price' => number_format($price / 100, 2, '.', ''), 'quantity' => $item['quantity'], 'line_total' => number_format($line / 100, 2, '.', '')];
            }
            $discount = (int) round((float) ($data['discount_amount'] ?? 0) * 100);
            if ($discount > $subtotal) {
                throw ValidationException::withMessages(['discount_amount' => 'El descuento no puede superar el subtotal.']);
            }
            $admin = null;
            if ($discount > 0) {
                $admin = User::query()->where('username', $data['admin_username'] ?? '')->where('role', Role::Administrador)->where('is_active', true)->first();
                if (! $admin || ! Hash::check($data['admin_password'] ?? '', $admin->password)) {
                    throw ValidationException::withMessages(['admin_password' => 'Autorización de administrador inválida.']);
                }
            }
            $total = $subtotal - $discount;
            $paid = (int) round((float) $data['payment']['amount'] * 100);
            if ($paid > $total) {
                throw ValidationException::withMessages(['payment.amount' => 'El monto pagado no puede superar el saldo.']);
            }
            $charge = Charge::query()->create(['consultation_id' => $consultation->id, 'subtotal' => number_format($subtotal / 100, 2, '.', ''),
                'discount_amount' => number_format($discount / 100, 2, '.', ''), 'discount_reason' => $data['discount_reason'] ?? null,
                'discount_authorized_by' => $admin?->id, 'total' => number_format($total / 100, 2, '.', ''), 'paid_total' => number_format($paid / 100, 2, '.', ''),
                'balance' => number_format(($total - $paid) / 100, 2, '.', ''), 'created_by' => $cashier->id]);
            $charge->items()->createMany($items);
            $this->recordPayment($charge, $session, $cashier, $data['payment']['method'], $paid, $data['payment']['cash_received'] ?? null);
            $consultation->update(['payment_status' => $paid === $total ? PaymentStatus::Pagada : PaymentStatus::PagoParcial]);
            $audit->log($cashier, 'caja', AuditAction::ChargeCreated, 'Registró un cobro.', newValues: ['charge_id' => $charge->id, 'total' => $charge->total]);
            if ($admin) {
                $audit->log($cashier, 'caja', AuditAction::DiscountApplied, 'Aplicó un descuento autorizado.', newValues: ['charge_id' => $charge->id, 'admin_id' => $admin->id, 'reason' => $data['discount_reason']]);
            }

            return $charge;
        });
    }

    public function addPayment(Charge $charge, array $data, User $cashier, AuditLogger $audit): Charge
    {
        return DB::transaction(function () use ($charge, $data, $cashier, $audit): Charge {
            $charge = Charge::query()->whereKey($charge->id)->lockForUpdate()->firstOrFail();
            $session = CashSession::query()->where('user_id', $cashier->id)->where('status', 'abierta')->lockForUpdate()->first();
            if (! $session) {
                throw ValidationException::withMessages(['cash' => 'Debe abrir la caja antes de registrar cobros.']);
            }
            $amount = (int) round((float) $data['amount'] * 100);
            $balance = (int) round((float) $charge->balance * 100);
            if ($amount > $balance) {
                throw ValidationException::withMessages(['payment.amount' => 'El monto pagado no puede superar el saldo.']);
            }
            $this->recordPayment($charge, $session, $cashier, $data['method'], $amount, $data['cash_received'] ?? null);
            $paid = (int) round((float) $charge->paid_total * 100) + $amount;
            $remaining = $balance - $amount;
            $charge->update(['paid_total' => number_format($paid / 100, 2, '.', ''), 'balance' => number_format($remaining / 100, 2, '.', '')]);
            $charge->consultation()->update(['payment_status' => $remaining === 0 ? PaymentStatus::Pagada : PaymentStatus::PagoParcial]);
            $audit->log($cashier, 'caja', AuditAction::PaymentAdded, 'Registró un pago.', newValues: ['charge_id' => $charge->id, 'amount' => number_format($amount / 100, 2, '.', '')]);

            return $charge;
        });
    }

    /**
     * @param  string|null  $cashReceived  Cash handed over by the client; kept only for cash payments.
     */
    private function recordPayment(Charge $charge, CashSession $session, User $cashier, string $method, int $amount, ?string $cashReceived = null): void
    {
        $isCash = $method === PaymentMethod::Efectivo->value;
        $receivedCents = $isCash && $cashReceived !== null && $cashReceived !== '' ? (int) round((float) $cashReceived * 100) : null;
        if ($receivedCents !== null && $receivedCents < $amount) {
            throw ValidationException::withMessages(['payment.cash_received' => 'El efectivo entregado no puede ser menor al monto a cobrar.']);
        }
        Payment::query()->create(['charge_id' => $charge->id, 'cash_session_id' => $session->id, 'method' => PaymentMethod::from($method),
            'amount' => number_format($amount / 100, 2, '.', ''), 'cash_received' => $receivedCents === null ? null : number_format($receivedCents / 100, 2, '.', ''),
            'paid_at' => now(), 'user_id' => $cashier->id]);
        if ($method === PaymentMethod::Efectivo->value) {
            $session->increment('cash_payments_total', number_format($amount / 100, 2, '.', ''));
            $session->refresh()->update(['expected_cash' => number_format((float) $session->opening_amount + (float) $session->cash_payments_total, 2, '.', '')]);
        }
    }
}
