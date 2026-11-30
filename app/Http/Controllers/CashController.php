<?php

namespace App\Http\Controllers;

use App\Enums\AuditAction;
use App\Enums\CashSessionStatus;
use App\Enums\ConsultationStatus;
use App\Enums\Currency;
use App\Enums\PaymentMethod;
use App\Enums\PaymentStatus;
use App\Enums\Role;
use App\Mail\ReceiptMail;
use App\Models\CashCount;
use App\Models\CashSession;
use App\Models\Charge;
use App\Models\Consultation;
use App\Models\ExchangeRate;
use App\Models\Service;
use App\Services\AuditLogger;
use App\Services\CashCounter;
use App\Services\ChargeService;
use App\Services\ExchangeRateService;
use App\Services\Reports\CashHistoryReport;
use App\Support\CashSessionData;
use App\Support\ChargeData;
use App\Support\ClinicSettings;
use App\Support\ExchangeRateData;
use App\Support\ServiceData;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class CashController extends Controller
{
    public function index(Request $request): Response
    {
        $session = CashSession::query()->where('user_id', $request->user()->id)->where('status', 'abierta')->with('receptionist')->first();
        $pending = Consultation::query()->where('status', ConsultationStatus::Cerrada)->where('payment_status', '!=', PaymentStatus::Pagada)->with(['pet.owner', 'vet', 'charge', 'services' => fn ($query) => $query->whereHas('service', fn ($serviceQuery) => $serviceQuery->where('is_active', true))->with('service')])->latest('closed_at')->get()->map(fn ($c): array => [
            'consultation_id' => $c->id, 'closed_at' => $c->closed_at?->toIso8601String(), 'pet' => ['id' => $c->pet->id, 'name' => $c->pet->name, 'species_label' => $c->pet->species->label()],
            'owner' => ['id' => $c->pet->owner->id, 'full_name' => $c->pet->owner->full_name], 'vet' => ['id' => $c->vet->id, 'name' => $c->vet->name],
            'payment_status' => $c->payment_status->value, 'payment_status_label' => $c->payment_status->label(), 'charge_id' => $c->charge?->id, 'balance' => $c->charge?->balance,
            'services' => $c->services->map(fn ($consultationService): array => ['service_id' => $consultationService->service_id, 'name' => $consultationService->service->name, 'price' => $consultationService->service->price, 'quantity' => $consultationService->quantity])->all(),
        ])->all();

        return Inertia::render('Caja/Index', ['session' => $session ? CashSessionData::make($session) : null, 'pendingAttentions' => $pending,
            'services' => Service::query()->where('is_active', true)->orderBy('name')->get()->map(fn ($service): array => ServiceData::make($service))->all(),
            'denominations' => Currency::denominationOptions(),
            'paymentMethods' => collect(PaymentMethod::cases())->map(fn ($method): array => ['value' => $method->value, 'label' => $method->label()])->all(),
            'recentSessions' => CashSessionData::makeMany(CashSession::query()->where('user_id', $request->user()->id)->latest('opened_at')->limit(5)->with('receptionist')->get())]);
    }

    public function open(Request $request, AuditLogger $audit, CashCounter $counter): RedirectResponse
    {
        $data = $request->validate([
            'currencies' => ['required', 'array', 'min:1'],
            'currencies.*' => ['required', 'string', 'distinct', Rule::enum(Currency::class)],
            'counts' => ['nullable', 'array'],
            'confirm_zero' => ['sometimes', 'boolean'],
        ]);
        $currencies = array_map(fn (string $value): Currency => Currency::from($value), $data['currencies']);
        if (! in_array(Currency::Bob, $currencies, true)) {
            throw ValidationException::withMessages(['currencies' => 'La caja siempre se abre con bolivianos.']);
        }
        $withDollars = in_array(Currency::Usd, $currencies, true);
        $bob = $counter->count(Currency::Bob, $data['counts'][Currency::Bob->value] ?? []);
        $usd = $withDollars ? $counter->count(Currency::Usd, $data['counts'][Currency::Usd->value] ?? []) : null;
        if ($usd !== null && $usd['cents'] === 0) {
            throw ValidationException::withMessages(['counts.USD' => 'Agrega al menos un billete en dólares o quita esa moneda.']);
        }
        if ($bob['cents'] === 0 && ! ($data['confirm_zero'] ?? false)) {
            throw ValidationException::withMessages(['confirm_zero' => 'Confirme la apertura sin efectivo inicial.']);
        }
        $existing = CashSession::query()->where('user_id', $request->user()->id)->where('status', 'abierta')->first();
        if ($existing) {
            throw ValidationException::withMessages(['counts' => 'Ya tiene una caja abierta desde '.$existing->opened_at->format('d/m/Y H:i').'.']);
        }
        DB::transaction(function () use ($request, $audit, $counter, $bob, $usd): void {
            $session = CashSession::query()->create([
                'user_id' => $request->user()->id, 'status' => CashSessionStatus::Abierta, 'opened_at' => now(),
                'opening_amount' => Currency::formatCents($bob['cents']), 'opening_amount_usd' => $usd === null ? null : Currency::formatCents($usd['cents']),
                'cash_payments_total' => '0.00', 'expected_cash' => Currency::formatCents($bob['cents']),
            ]);
            $counter->store($session, CashCount::STAGE_OPENING, Currency::Bob, $bob['rows']);
            if ($usd !== null) {
                $counter->store($session, CashCount::STAGE_OPENING, Currency::Usd, $usd['rows']);
            }
            $audit->log($request->user(), 'caja', AuditAction::CashOpened, 'Abrió una caja.', newValues: CashSessionData::make($session->load('receptionist')));
        });

        return to_route('cash.index');
    }

    public function close(Request $request, AuditLogger $audit, CashCounter $counter): RedirectResponse
    {
        $data = $request->validate(['counts' => ['nullable', 'array'], 'justification' => ['nullable', 'string', 'max:1000']]);
        $session = DB::transaction(function () use ($request, $data, $audit, $counter): CashSession {
            $session = CashSession::query()->where('user_id', $request->user()->id)->where('status', 'abierta')->lockForUpdate()->first();
            if (! $session) {
                throw ValidationException::withMessages(['cash' => 'No hay una caja abierta para cerrar.']);
            }
            $bob = $counter->count(Currency::Bob, $data['counts'][Currency::Bob->value] ?? []);
            $usd = null;
            if ($session->hasDollars()) {
                if (! array_key_exists(Currency::Usd->value, $data['counts'] ?? [])) {
                    throw ValidationException::withMessages(['counts.USD' => 'Cuente los dólares de la caja para cerrarla.']);
                }
                $usd = $counter->count(Currency::Usd, $data['counts'][Currency::Usd->value]);
            }
            $openingCents = (int) round((float) $session->opening_amount * 100);
            $expected = $openingCents + (int) round((float) $session->payments()->where('method', PaymentMethod::Efectivo->value)->sum('amount') * 100);
            $difference = $bob['cents'] - $expected;
            $differenceUsd = $usd === null ? null : $usd['cents'] - (int) round((float) $session->opening_amount_usd * 100);
            if (($difference !== 0 || ($differenceUsd ?? 0) !== 0) && blank($data['justification'] ?? null)) {
                throw ValidationException::withMessages(['justification' => 'Justifique la diferencia para cerrar la caja.']);
            }
            $session->update([
                'status' => CashSessionStatus::Cerrada, 'closed_at' => now(),
                'cash_payments_total' => Currency::formatCents($expected - $openingCents), 'expected_cash' => Currency::formatCents($expected),
                'counted_cash' => Currency::formatCents($bob['cents']), 'difference' => Currency::formatCents($difference),
                'counted_cash_usd' => $usd === null ? null : Currency::formatCents($usd['cents']),
                'difference_usd' => $differenceUsd === null ? null : Currency::formatCents($differenceUsd),
                'justification' => $data['justification'] ?? null,
            ]);
            $counter->store($session, CashCount::STAGE_CLOSING, Currency::Bob, $bob['rows']);
            if ($usd !== null) {
                $counter->store($session, CashCount::STAGE_CLOSING, Currency::Usd, $usd['rows']);
            }
            $audit->log($request->user(), 'caja', AuditAction::CashClosed, 'Cerró una caja.', newValues: [
                'cash_session_id' => $session->id, 'difference' => $session->difference, 'difference_usd' => $session->difference_usd, 'justification' => $session->justification,
            ]);

            return $session;
        });

        return to_route('cash.show', $session);
    }

    public function show(CashSession $cashSession): Response
    {
        $this->authorizeSession($cashSession);

        return Inertia::render('Caja/Cierre', ['clinic' => ClinicSettings::make(), 'session' => CashSessionData::make($cashSession->load('receptionist')),
            'charges' => $cashSession->payments()->with('charge')->get()->pluck('charge')->unique('id')->map(fn ($c): array => ChargeData::make($c))->values()->all()]);
    }

    public function history(Request $request): Response
    {
        $data = $request->validate(['from' => ['nullable', 'date'], 'to' => ['nullable', 'date', 'after_or_equal:from']]);

        return Inertia::render('Caja/Historial', app(CashHistoryReport::class)->make($data, $request->user()));
    }

    public function charge(Request $request, ChargeService $service, AuditLogger $audit): RedirectResponse
    {
        $data = $request->validate(['consultation_id' => ['required', 'exists:consultations,id'], 'items' => ['required', 'array', 'min:1'], 'items.*.service_id' => ['required', 'exists:services,id'], 'items.*.quantity' => ['required', 'integer', 'min:1'], 'discount_amount' => ['nullable', 'numeric', 'min:0', 'decimal:0,2'], 'discount_reason' => ['required_with:discount_amount', 'nullable', 'string', 'max:255'], 'admin_username' => ['required_with:discount_amount', 'nullable', 'string'], 'admin_password' => ['required_with:discount_amount', 'nullable', 'string'], 'payment.method' => ['required', 'in:efectivo,qr,tarjeta,transferencia'], 'payment.amount' => ['required', 'numeric', 'gt:0', 'decimal:0,2'], 'payment.cash_received' => ['nullable', 'numeric', 'decimal:0,2']]);
        $charge = $service->create($data, $request->user(), $audit);
        $email = $this->queueReceipt($request, $charge, $audit);

        return to_route('charges.receipt', $charge)->with('success', "Cobro registrado. Se envió el comprobante a {$email}.");
    }

    public function payment(Request $request, Charge $charge, ChargeService $service, AuditLogger $audit): RedirectResponse
    {
        $data = $request->validate(['method' => ['required', 'in:efectivo,qr,tarjeta,transferencia'], 'amount' => ['required', 'numeric', 'gt:0', 'decimal:0,2'], 'cash_received' => ['nullable', 'numeric', 'decimal:0,2']]);
        $charge = $service->addPayment($charge, $data, $request->user(), $audit);
        $email = $this->queueReceipt($request, $charge, $audit);

        return to_route('charges.receipt', $charge)->with('success', "Pago registrado. Se envió el comprobante a {$email}.");
    }

    public function receipt(Charge $charge): Response
    {
        return Inertia::render('Caja/Comprobante', ['clinic' => ClinicSettings::make(), 'charge' => ChargeData::make($charge), 'issued_at' => now()->toIso8601String()]);
    }

    public function emailReceipt(Request $request, Charge $charge, AuditLogger $audit): RedirectResponse
    {
        $email = $this->queueReceipt($request, $charge, $audit);

        return back()->with('success', "Se envió el comprobante a {$email}.");
    }

    /**
     * Queues the receipt to the pet owner and audits it; returns the address used.
     */
    private function queueReceipt(Request $request, Charge $charge, AuditLogger $audit): string
    {
        $email = $charge->loadMissing('consultation.pet.owner')->consultation->pet->owner->email;
        Mail::to($email)->queue(new ReceiptMail($charge));
        $audit->log($request->user(), 'caja', AuditAction::ReceiptEmailed, 'Envió el comprobante al propietario por correo.', newValues: [
            'charge_id' => $charge->id, 'email' => $email,
        ]);

        return $email;
    }

    public function exchange(Request $request, ExchangeRateService $rates): Response
    {
        $filters = $request->validate(['from' => ['nullable', 'date'], 'to' => ['nullable', 'date', 'after_or_equal:from']]);
        $current = $rates->refresh();
        $history = ExchangeRate::query()->when($filters['from'] ?? null, fn ($q, $from) => $q->whereDate('fetched_at', '>=', $from))->when($filters['to'] ?? null, fn ($q, $to) => $q->whereDate('fetched_at', '<=', $to))->orderBy('fetched_at')->get()->map(fn ($r): array => ['fetched_at' => $r->fetched_at->toIso8601String(), 'rate' => $r->rate])->all();
        $stale = ! $current || $current->fetched_at->lt(now()->subMinutes(10));

        return Inertia::render('TipoCambio', ['current' => $current ? ExchangeRateData::make($current) : null, 'stale' => $stale, 'message' => $stale ? 'Cotización no actualizada' : null, 'history' => $history, 'filters' => ['from' => $filters['from'] ?? null, 'to' => $filters['to'] ?? null]]);
    }

    public function refresh(ExchangeRateService $rates): RedirectResponse
    {
        $rates->refresh(true);

        return back();
    }

    private function authorizeSession(CashSession $session): void
    {
        if (auth()->user()->role !== Role::Administrador && $session->user_id !== auth()->id()) {
            abort(403);
        }
    }
}
