<?php

namespace App\Http\Controllers;

use App\Enums\AuditAction;
use App\Enums\CashSessionStatus;
use App\Enums\ConsultationStatus;
use App\Enums\PaymentMethod;
use App\Enums\PaymentStatus;
use App\Enums\Role;
use App\Models\CashSession;
use App\Models\Charge;
use App\Models\Consultation;
use App\Models\ExchangeRate;
use App\Models\Service;
use App\Services\AuditLogger;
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
            'paymentMethods' => collect(PaymentMethod::cases())->map(fn ($method): array => ['value' => $method->value, 'label' => $method->label()])->all(),
            'recentSessions' => CashSessionData::makeMany(CashSession::query()->where('user_id', $request->user()->id)->latest('opened_at')->limit(5)->with('receptionist')->get())]);
    }

    public function open(Request $request, AuditLogger $audit): RedirectResponse
    {
        $data = $request->validate(['opening_amount' => ['required', 'numeric', 'min:0', 'decimal:0,2'], 'confirm_zero' => ['sometimes', 'boolean']]);
        if ((float) $data['opening_amount'] === 0.0 && ! ($data['confirm_zero'] ?? false)) {
            throw ValidationException::withMessages(['confirm_zero' => 'Confirme la apertura sin efectivo inicial.']);
        }
        $existing = CashSession::query()->where('user_id', $request->user()->id)->where('status', 'abierta')->first();
        if ($existing) {
            throw ValidationException::withMessages(['opening_amount' => 'Ya tiene una caja abierta desde '.$existing->opened_at->format('d/m/Y H:i').'.']);
        }
        $session = DB::transaction(fn () => CashSession::query()->create(['user_id' => $request->user()->id, 'status' => CashSessionStatus::Abierta, 'opened_at' => now(), 'opening_amount' => $data['opening_amount'], 'cash_payments_total' => '0.00', 'expected_cash' => $data['opening_amount']]));
        $audit->log($request->user(), 'caja', AuditAction::CashOpened, 'Abrió una caja.', newValues: CashSessionData::make($session));

        return to_route('cash.index');
    }

    public function close(Request $request, AuditLogger $audit): RedirectResponse
    {
        $data = $request->validate(['counted_cash' => ['required', 'numeric', 'min:0', 'decimal:0,2'], 'justification' => ['nullable', 'string', 'max:1000']]);
        $session = DB::transaction(function () use ($request, $data, $audit): CashSession {
            $session = CashSession::query()->where('user_id', $request->user()->id)->where('status', 'abierta')->lockForUpdate()->first();
            if (! $session) {
                throw ValidationException::withMessages(['cash' => 'No hay una caja abierta para cerrar.']);
            }
            $expected = (int) round(((float) $session->opening_amount + (float) $session->payments()->where('method', PaymentMethod::Efectivo->value)->sum('amount')) * 100);
            $counted = (int) round((float) $data['counted_cash'] * 100);
            $difference = $counted - $expected;
            if ($difference !== 0 && blank($data['justification'] ?? null)) {
                throw ValidationException::withMessages(['justification' => 'Justifique la diferencia para cerrar la caja.']);
            }
            $session->update(['status' => CashSessionStatus::Cerrada, 'closed_at' => now(), 'cash_payments_total' => number_format(($expected - (int) round((float) $session->opening_amount * 100)) / 100, 2, '.', ''), 'expected_cash' => number_format($expected / 100, 2, '.', ''), 'counted_cash' => number_format($counted / 100, 2, '.', ''), 'difference' => number_format($difference / 100, 2, '.', ''), 'justification' => $data['justification'] ?? null]);
            $audit->log($request->user(), 'caja', AuditAction::CashClosed, 'Cerró una caja.', newValues: ['cash_session_id' => $session->id, 'difference' => $session->difference, 'justification' => $session->justification]);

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
        $data = $request->validate(['consultation_id' => ['required', 'exists:consultations,id'], 'items' => ['required', 'array', 'min:1'], 'items.*.service_id' => ['required', 'exists:services,id'], 'items.*.quantity' => ['required', 'integer', 'min:1'], 'discount_amount' => ['nullable', 'numeric', 'min:0', 'decimal:0,2'], 'discount_reason' => ['required_with:discount_amount', 'nullable', 'string', 'max:255'], 'admin_username' => ['required_with:discount_amount', 'nullable', 'string'], 'admin_password' => ['required_with:discount_amount', 'nullable', 'string'], 'payment.method' => ['required', 'in:efectivo,qr,tarjeta,transferencia'], 'payment.amount' => ['required', 'numeric', 'gt:0', 'decimal:0,2']]);
        $charge = $service->create($data, $request->user(), $audit);

        return to_route('charges.receipt', $charge);
    }

    public function payment(Request $request, Charge $charge, ChargeService $service, AuditLogger $audit): RedirectResponse
    {
        $data = $request->validate(['method' => ['required', 'in:efectivo,qr,tarjeta,transferencia'], 'amount' => ['required', 'numeric', 'gt:0', 'decimal:0,2']]);
        $charge = $service->addPayment($charge, $data, $request->user(), $audit);

        return to_route('charges.receipt', $charge);
    }

    public function receipt(Charge $charge): Response
    {
        return Inertia::render('Caja/Comprobante', ['clinic' => ClinicSettings::make(), 'charge' => ChargeData::make($charge), 'issued_at' => now()->toIso8601String()]);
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
