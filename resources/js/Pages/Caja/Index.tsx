import React, { useEffect, useMemo, useState } from 'react';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { SecurityLayout } from '../../Components/SecurityLayout';
import {
  CashSession,
  Option,
  PageProps,
  PendingAttention,
  Service,
} from '../../types';
import { formatDate, formatDateTime, formatMoney } from '../../utils/formatters';

interface CashIndexProps extends PageProps {
  session: CashSession | null;
  pendingAttentions?: PendingAttention[];
  services?: Service[];
  paymentMethods?: Option[];
  recentSessions?: CashSession[];
}

const defaultPaymentMethods: Option[] = [
  { value: 'efectivo', label: 'Efectivo' },
  { value: 'qr', label: 'QR' },
  { value: 'tarjeta', label: 'Tarjeta' },
  { value: 'transferencia', label: 'Transferencia' },
];

const inputClass =
  'mt-1.5 w-full rounded-lg bg-surface-container-low px-3 py-2 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary';

export default function Index({
  session,
  pendingAttentions = [],
  services = [],
  paymentMethods = defaultPaymentMethods,
  recentSessions = [],
}: CashIndexProps) {
  const { auth } = usePage<PageProps>().props;

  const [activeFilter, setActiveFilter] = useState<'todas' | 'pendiente' | 'pago_parcial' | 'pagada'>(
    'todas'
  );
  const [searchTerm, setSearchTerm] = useState('');

  // Modals state
  const [cobrarAttention, setCobrarAttention] = useState<PendingAttention | null>(null);
  const [pagarSaldoAttention, setPagarSaldoAttention] = useState<PendingAttention | null>(null);
  const [showCloseModal, setShowCloseModal] = useState(false);

  const safePaymentMethods =
    paymentMethods.length > 0 ? paymentMethods : defaultPaymentMethods;

  // Filtered attentions
  const filteredAttentions = useMemo(() => {
    return pendingAttentions.filter((att) => {
      const matchesFilter =
        activeFilter === 'todas' ? true : att.payment_status === activeFilter;

      const matchesSearch =
        searchTerm.trim() === '' ||
        att.pet.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        att.owner.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        att.vet.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        att.consultation_id.toString().includes(searchTerm);

      return matchesFilter && matchesSearch;
    });
  }, [pendingAttentions, activeFilter, searchTerm]);

  return (
    <SecurityLayout currentView="caja">
      <Head title="Caja y Cobros - VetCare OS" />

      <div className="flex flex-col gap-space-lg">
        {/* Top Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-label-md text-label-md font-bold uppercase tracking-wider text-secondary">
              Módulo de Cobros y Caja
            </p>
            <h1 className="mt-1 font-display-lg text-display-lg text-on-surface">
              Caja de Turno
            </h1>
            <p className="mt-2 text-sm text-on-surface-variant">
              Gestión de cobro de atenciones médicas, apertura y arqueo de caja diaria.
            </p>
          </div>

          {session && (
            <button
              type="button"
              onClick={() => setShowCloseModal(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-error px-4 py-2.5 text-sm font-bold text-on-error shadow-xs transition-colors hover:bg-error/90"
            >
              <span className="material-symbols-outlined text-[18px]">lock</span>
              <span>Cerrar caja y cuadre</span>
            </button>
          )}
        </div>

        {/* 1. SESSION STATUS BANNER */}
        {!session ? (
          <OpenCashSection />
        ) : (
          <ActiveSessionHeader session={session} />
        )}

        {/* 2. ATTENTIONS AND BILLING TABLE */}
        {session && (
          <section className="overflow-hidden rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest shadow-xs">
            {/* Table Controls */}
            <div className="flex flex-col gap-4 border-b border-surface-container-high/40 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2 overflow-x-auto">
                <button
                  type="button"
                  onClick={() => setActiveFilter('todas')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                    activeFilter === 'todas'
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
                  }`}
                >
                  Todas ({pendingAttentions.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveFilter('pendiente')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                    activeFilter === 'pendiente'
                      ? 'bg-amber-600 text-white'
                      : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
                  }`}
                >
                  Pendientes ({pendingAttentions.filter((a) => a.payment_status === 'pendiente').length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveFilter('pago_parcial')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                    activeFilter === 'pago_parcial'
                      ? 'bg-secondary text-on-secondary'
                      : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
                  }`}
                >
                  Pago Parcial ({pendingAttentions.filter((a) => a.payment_status === 'pago_parcial').length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveFilter('pagada')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                    activeFilter === 'pagada'
                      ? 'bg-emerald-700 text-white'
                      : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
                  }`}
                >
                  Pagadas ({pendingAttentions.filter((a) => a.payment_status === 'pagada').length})
                </button>
              </div>

              {/* Search Box */}
              <div className="relative min-w-[240px]">
                <span className="material-symbols-outlined absolute left-3 top-2.5 text-[18px] text-on-surface-variant">
                  search
                </span>
                <input
                  type="text"
                  placeholder="Buscar paciente, tutor o folio..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full rounded-xl bg-surface-container-low pl-9 pr-3 py-2 text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-surface-container-low text-xs font-semibold uppercase text-on-surface-variant">
                  <tr>
                    <th className="p-4">Consulta</th>
                    <th className="p-4">Paciente</th>
                    <th className="p-4">Propietario / Tutor</th>
                    <th className="p-4">Veterinario</th>
                    <th className="p-4">Estado Cobro</th>
                    <th className="p-4">Saldo Pendiente</th>
                    <th className="p-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container-high/30">
                  {filteredAttentions.map((att) => (
                    <tr
                      key={att.consultation_id}
                      className="hover:bg-surface-container-low/40 transition-colors"
                    >
                      <td className="p-4">
                        <span className="font-mono text-xs font-bold text-on-surface">
                          #{att.consultation_id.toString().padStart(5, '0')}
                        </span>
                        <p className="text-[11px] text-on-surface-variant">
                          {formatDateTime(att.closed_at)}
                        </p>
                      </td>
                      <td className="p-4">
                        <p className="font-bold text-on-surface">{att.pet.name}</p>
                        <span className="text-xs text-on-surface-variant">
                          {att.pet.species_label}
                        </span>
                      </td>
                      <td className="p-4 text-on-surface-variant">
                        {att.owner.full_name}
                      </td>
                      <td className="p-4 text-on-surface-variant">{att.vet.name}</td>
                      <td className="p-4">
                        <PaymentStatusBadge status={att.payment_status} label={att.payment_status_label} />
                      </td>
                      <td className="p-4 font-semibold text-on-surface">
                        {formatMoney(att.balance)}
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {att.payment_status === 'pendiente' && (
                            <button
                              type="button"
                              onClick={() => setCobrarAttention(att)}
                              className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-on-primary shadow-xs hover:bg-primary/90 transition-colors"
                            >
                              <span className="material-symbols-outlined text-[16px]">
                                payments
                              </span>
                              <span>Cobrar</span>
                            </button>
                          )}

                          {att.payment_status === 'pago_parcial' && (
                            <>
                              <button
                                type="button"
                                onClick={() => setPagarSaldoAttention(att)}
                                className="inline-flex items-center gap-1 rounded-lg bg-secondary px-3 py-1.5 text-xs font-bold text-on-secondary shadow-xs hover:bg-secondary/90 transition-colors"
                              >
                                <span className="material-symbols-outlined text-[16px]">
                                  attach_money
                                </span>
                                <span>Pagar saldo</span>
                              </button>
                              {att.charge_id && (
                                <Link
                                  href={`/cobros/${att.charge_id}/comprobante`}
                                  className="inline-flex items-center gap-1 rounded-lg bg-surface-container px-2.5 py-1.5 text-xs font-semibold text-primary hover:bg-surface-container-high transition-colors"
                                  title="Ver comprobante emitido"
                                >
                                  <span className="material-symbols-outlined text-[16px]">
                                    receipt
                                  </span>
                                </Link>
                              )}
                            </>
                          )}

                          {att.payment_status === 'pagada' && att.charge_id && (
                            <Link
                              href={`/cobros/${att.charge_id}/comprobante`}
                              className="inline-flex items-center gap-1 rounded-lg bg-surface-container px-3 py-1.5 text-xs font-semibold text-primary hover:bg-surface-container-high transition-colors"
                            >
                              <span className="material-symbols-outlined text-[16px]">
                                receipt
                              </span>
                              <span>Ver comprobante</span>
                            </Link>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}

                  {filteredAttentions.length === 0 && (
                    <tr>
                      <td
                        colSpan={7}
                        className="p-12 text-center text-sm text-on-surface-variant"
                      >
                        No se encontraron atenciones médicas para el filtro seleccionado.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* 3. RECENT SESSIONS TABLE (shown when no active session or as reference) */}
        {!session && recentSessions.length > 0 && (
          <section className="overflow-hidden rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-6 shadow-xs">
            <h3 className="text-base font-bold text-on-surface">Cierres Recientes de Caja</h3>
            <p className="mt-1 text-xs text-on-surface-variant">
              Historial de turnos anteriores atendidos en el sistema.
            </p>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-surface-container-low text-xs font-semibold uppercase text-on-surface-variant">
                  <tr>
                    <th className="p-3">Turno</th>
                    <th className="p-3">Apertura</th>
                    <th className="p-3">Cierre</th>
                    <th className="p-3">Cajero(a)</th>
                    <th className="p-3">Monto Inicial</th>
                    <th className="p-3">Efectivo Contado</th>
                    <th className="p-3">Diferencia</th>
                    <th className="p-3 text-right">Reporte</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container-high/30">
                  {recentSessions.map((s) => (
                    <tr key={s.id} className="hover:bg-surface-container-low/40">
                      <td className="p-3 font-mono text-xs font-bold text-on-surface">
                        #CAJA-{s.id.toString().padStart(5, '0')}
                      </td>
                      <td className="p-3 text-xs text-on-surface-variant">
                        {formatDateTime(s.opened_at)}
                      </td>
                      <td className="p-3 text-xs text-on-surface-variant">
                        {s.closed_at ? formatDateTime(s.closed_at) : '—'}
                      </td>
                      <td className="p-3 text-xs text-on-surface">{s.receptionist.name}</td>
                      <td className="p-3 text-xs font-medium text-on-surface">
                        {formatMoney(s.opening_amount)}
                      </td>
                      <td className="p-3 text-xs font-medium text-on-surface">
                        {s.counted_cash !== null ? formatMoney(s.counted_cash) : '—'}
                      </td>
                      <td className="p-3 text-xs">
                        {s.difference !== null ? (
                          <span
                            className={`font-semibold ${
                              parseFloat(s.difference) === 0
                                ? 'text-secondary'
                                : 'text-error'
                            }`}
                          >
                            {formatMoney(s.difference)}
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="p-3 text-right">
                        <Link
                          href={`/caja/${s.id}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                        >
                          <span>Ver reporte</span>
                          <span className="material-symbols-outlined text-[14px]">
                            arrow_forward
                          </span>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>

      {/* COBRAR MODAL */}
      {cobrarAttention && (
        <CobrarModal
          key={cobrarAttention.consultation_id}
          attention={cobrarAttention}
          services={services}
          paymentMethods={safePaymentMethods}
          onClose={() => setCobrarAttention(null)}
        />
      )}

      {/* PAGAR SALDO MODAL */}
      {pagarSaldoAttention && (
        <PagarSaldoModal
          attention={pagarSaldoAttention}
          paymentMethods={safePaymentMethods}
          onClose={() => setPagarSaldoAttention(null)}
        />
      )}

      {/* CERRAR CAJA MODAL */}
      {showCloseModal && session && (
        <CerrarCajaModal session={session} onClose={() => setShowCloseModal(false)} />
      )}
    </SecurityLayout>
  );
}

// ---------------------------------------------------------------------------
// BADGE COMPONENT
// ---------------------------------------------------------------------------

function PaymentStatusBadge({
  status,
  label,
}: {
  status: 'pendiente' | 'pago_parcial' | 'pagada';
  label: string;
}) {
  if (status === 'pagada') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-secondary-container px-2.5 py-0.5 text-xs font-bold text-on-secondary-container">
        <span className="h-1.5 w-1.5 rounded-full bg-secondary" />
        <span>{label}</span>
      </span>
    );
  }

  if (status === 'pago_parcial') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary">
        <span className="h-1.5 w-1.5 rounded-full bg-primary" />
        <span>{label}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-900 px-2.5 py-0.5 text-xs font-bold">
      <span className="h-1.5 w-1.5 rounded-full bg-amber-600" />
      <span>{label}</span>
    </span>
  );
}

// ---------------------------------------------------------------------------
// OPEN CASH SECTION (UC-27, RU-REC-11, RN-11)
// ---------------------------------------------------------------------------

function OpenCashSection() {
  const form = useForm({
    opening_amount: '0.00',
    confirm_zero: false,
  });

  const parsedAmount = parseFloat(form.data.opening_amount || '0');
  const isZeroAmount = isNaN(parsedAmount) || parsedAmount === 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    form.post('/caja/abrir', {
      preserveScroll: true,
    });
  };

  return (
    <section className="rounded-2xl border-2 border-primary/20 bg-surface-container-lowest p-6 sm:p-8 shadow-sm">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <span className="material-symbols-outlined text-[32px]">point_of_sale</span>
          </div>
          <div>
            <h2 className="text-xl font-bold text-on-surface">Apertura de Turno de Caja</h2>
            <p className="mt-1 text-sm text-on-surface-variant">
              No registra una caja abierta en este momento. Sin caja abierta no se pueden registrar cobros ni pagos (RN-11).
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 max-w-lg space-y-4">
        <div>
          <label className="block text-sm font-semibold text-on-surface">
            Monto inicial en efectivo (Bs) <span className="text-error">*</span>
            <input
              type="number"
              step="0.01"
              min="0"
              required
              value={form.data.opening_amount}
              onChange={(e) => form.setData('opening_amount', e.target.value)}
              placeholder="0.00"
              className={inputClass}
            />
          </label>
          <span className="mt-1 block text-xs text-on-surface-variant">
            Cuente el efectivo disponible en caja e ingrese el saldo inicial de apertura.
          </span>
          {form.errors.opening_amount && (
            <span className="mt-1.5 block text-xs font-semibold text-error">
              {form.errors.opening_amount}
            </span>
          )}
        </div>

        {/* Alt A: Confirmación apertura en Bs 0 */}
        {isZeroAmount && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={form.data.confirm_zero}
                onChange={(e) => form.setData('confirm_zero', e.target.checked)}
                className="mt-0.5 rounded text-primary focus:ring-primary"
              />
              <div>
                <span className="text-sm font-bold text-amber-950">
                  Confirmar apertura con Bs 0,00 inicial
                </span>
                <p className="text-xs text-amber-800">
                  Confirme que inicia el turno sin fondo de cambio ni efectivo en caja (Alt A, RN-11).
                </p>
              </div>
            </label>
            {form.errors.confirm_zero && (
              <span className="mt-1.5 block text-xs font-semibold text-error">
                {form.errors.confirm_zero}
              </span>
            )}
          </div>
        )}

        <button
          type="submit"
          disabled={form.processing || (isZeroAmount && !form.data.confirm_zero)}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-sm font-bold text-on-primary shadow-xs transition-colors hover:bg-primary/90 disabled:opacity-50 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">lock_open</span>
          <span>Abrir caja de turno</span>
        </button>
      </form>
    </section>
  );
}

// ---------------------------------------------------------------------------
// ACTIVE SESSION HEADER
// ---------------------------------------------------------------------------

function ActiveSessionHeader({ session }: { session: CashSession }) {
  return (
    <section className="rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-6 shadow-xs">
      <div className="flex flex-col justify-between gap-4 border-b border-surface-container-high/40 pb-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary-container text-on-secondary-container">
            <span className="material-symbols-outlined text-[22px]">savings</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-on-surface">
                Caja #{session.id.toString().padStart(5, '0')}
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-secondary-container px-2 py-0.5 text-xs font-bold text-on-secondary-container">
                <span className="h-1.5 w-1.5 rounded-full bg-secondary animate-pulse" />
                <span>{session.status_label}</span>
              </span>
            </div>
            <p className="text-xs text-on-surface-variant">
              Apertura: {formatDateTime(session.opened_at)} · Cajero(a):{' '}
              <strong className="text-on-surface">{session.receptionist.name}</strong>
            </p>
          </div>
        </div>

        {/* Totals by payment method pills */}
        <div className="flex flex-wrap items-center gap-2">
          {session.totals_by_method.map((tm) => (
            <div
              key={tm.method}
              className="rounded-lg bg-surface-container-low px-3 py-1 text-xs text-on-surface"
            >
              <span className="text-on-surface-variant">{tm.label}: </span>
              <span className="font-bold">{formatMoney(tm.total)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Financial Metrics Cards */}
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl bg-surface-container-low p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
            Monto Inicial en Efectivo
          </p>
          <p className="mt-1 text-xl font-bold text-on-surface">
            {formatMoney(session.opening_amount)}
          </p>
        </div>

        <div className="rounded-xl bg-surface-container-low p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
            Cobros en Efectivo del Turno
          </p>
          <p className="mt-1 text-xl font-bold text-primary">
            {formatMoney(session.cash_payments_total)}
          </p>
        </div>

        <div className="rounded-xl bg-surface-container-low p-4 border border-secondary/30">
          <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
            Efectivo Esperado en Caja (RN-12)
          </p>
          <p className="mt-1 text-xl font-bold text-secondary">
            {formatMoney(session.expected_cash)}
          </p>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// COBRAR MODAL (S4, S5, UC-20, RN-11)
// ---------------------------------------------------------------------------

function CobrarModal({
  attention,
  services,
  paymentMethods,
  onClose,
}: {
  attention: PendingAttention;
  services: Service[];
  paymentMethods: Option[];
  onClose: () => void;
}) {
  const [selectedItems, setSelectedItems] = useState<{ service_id: number; quantity: number }[]>(() => {
    if (attention.services && attention.services.length > 0) {
      return attention.services.map((s) => ({
        service_id: s.service_id,
        quantity: s.quantity,
      }));
    }
    return services.length > 0 ? [{ service_id: services[0].id, quantity: 1 }] : [];
  });

  useEffect(() => {
    if (attention.services && attention.services.length > 0) {
      setSelectedItems(
        attention.services.map((s) => ({
          service_id: s.service_id,
          quantity: s.quantity,
        }))
      );
    } else if (services.length > 0) {
      setSelectedItems([{ service_id: services[0].id, quantity: 1 }]);
    } else {
      setSelectedItems([]);
    }
  }, [attention, services]);

  const [applyDiscount, setApplyDiscount] = useState(false);
  const [discountAmount, setDiscountAmount] = useState('');
  const [discountReason, setDiscountReason] = useState('');
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');

  const [paymentMethod, setPaymentMethod] = useState(
    paymentMethods[0]?.value || 'efectivo'
  );
  const [paymentAmount, setPaymentAmount] = useState('');
  const [userCustomAmount, setUserCustomAmount] = useState(false);

  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});

  const form = useForm<{
    consultation_id: number;
    items: { service_id: number; quantity: number }[];
    discount_amount?: string;
    discount_reason?: string;
    admin_username?: string;
    admin_password?: string;
    payment: {
      method: string;
      amount: string;
    };
  }>({
    consultation_id: attention.consultation_id,
    items: [],
    discount_amount: undefined,
    discount_reason: undefined,
    admin_username: undefined,
    admin_password: undefined,
    payment: {
      method: paymentMethod,
      amount: '',
    },
  });

  // Calculate live subtotal
  const subtotal = useMemo(() => {
    return selectedItems.reduce((acc, item) => {
      const s = services.find((srv) => srv.id === item.service_id);
      const price = s ? parseFloat(s.price) : 0;
      return acc + price * item.quantity;
    }, 0);
  }, [selectedItems, services]);

  const discountVal = applyDiscount ? parseFloat(discountAmount || '0') : 0;
  const safeDiscount = isNaN(discountVal) ? 0 : discountVal;
  const total = Math.max(0, subtotal - safeDiscount);

  // Sync default payment amount if user hasn't explicitly entered a custom amount
  const displayedPaymentAmount = userCustomAmount
    ? paymentAmount
    : total > 0
    ? total.toFixed(2)
    : '0.00';

  const paidAmountVal = parseFloat(displayedPaymentAmount || '0');
  const safePaidAmount = isNaN(paidAmountVal) ? 0 : paidAmountVal;
  const liveBalance = Math.max(0, total - safePaidAmount);

  const handleAddItem = () => {
    if (services.length > 0) {
      setSelectedItems([...selectedItems, { service_id: services[0].id, quantity: 1 }]);
    }
  };

  const handleRemoveItem = (index: number) => {
    const updated = selectedItems.filter((_, idx) => idx !== index);
    setSelectedItems(updated);
  };

  const handleUpdateItem = (index: number, service_id: number, quantity: number) => {
    const updated = [...selectedItems];
    updated[index] = { service_id, quantity: Math.max(1, quantity) };
    setSelectedItems(updated);
  };

  const validate = (): boolean => {
    const errs: Record<string, string> = {};

    if (selectedItems.length === 0) {
      errs.items = 'Debe agregar al menos un servicio para registrar el cobro.';
    }

    if (applyDiscount) {
      if (safeDiscount <= 0) {
        errs.discount_amount = 'El monto del descuento debe ser mayor a 0.';
      } else if (safeDiscount > subtotal) {
        errs.discount_amount = 'El descuento no puede superar el subtotal de la atención.';
      }
      if (!discountReason.trim()) {
        errs.discount_reason = 'El motivo del descuento es obligatorio.';
      }
      if (!adminUsername.trim()) {
        errs.admin_username = 'El usuario administrador es obligatorio para autorizar el descuento.';
      }
      if (!adminPassword.trim()) {
        errs.admin_password = 'La contraseña del administrador es obligatoria.';
      }
    }

    if (safePaidAmount <= 0) {
      errs.payment_amount = 'El monto pagado debe ser mayor a 0.';
    } else if (safePaidAmount > total) {
      errs.payment_amount = 'El monto pagado no puede superar el total a cobrar.';
    }

    setClientErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    form.setData({
      consultation_id: attention.consultation_id,
      items: selectedItems,
      discount_amount: applyDiscount ? safeDiscount.toFixed(2) : undefined,
      discount_reason: applyDiscount ? discountReason.trim() : undefined,
      admin_username: applyDiscount ? adminUsername.trim() : undefined,
      admin_password: applyDiscount ? adminPassword : undefined,
      payment: {
        method: paymentMethod,
        amount: safePaidAmount.toFixed(2),
      },
    });

    // Make request via router.post or form.post
    router.post(
      '/cobros',
      {
        consultation_id: attention.consultation_id,
        items: selectedItems,
        discount_amount: applyDiscount ? safeDiscount.toFixed(2) : null,
        discount_reason: applyDiscount ? discountReason.trim() : null,
        admin_username: applyDiscount ? adminUsername.trim() : null,
        admin_password: applyDiscount ? adminPassword : null,
        payment: {
          method: paymentMethod,
          amount: safePaidAmount.toFixed(2),
        },
      },
      {
        onSuccess: () => {
          onClose();
        },
        onError: (errs) => {
          setClientErrors(errs);
        },
      }
    );
  };

  return (
    <Modal title={`Registrar Cobro: ${attention.pet.name} (${attention.owner.full_name})`} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Patient / Attention Details */}
        <div className="rounded-xl bg-surface-container-low p-3.5 text-xs text-on-surface">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-bold text-on-surface">{attention.pet.name}</span>
              <span className="text-on-surface-variant"> ({attention.pet.species_label})</span>
              <span className="text-outline"> · Tutor: </span>
              <span className="font-semibold">{attention.owner.full_name}</span>
            </div>
            <div className="text-right">
              <span className="font-mono text-outline">Consulta #{attention.consultation_id}</span>
            </div>
          </div>
        </div>

        {/* 1. Services Line Items */}
        <div>
          <div className="flex items-center justify-between pb-2">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-on-surface">Detalle de Servicios</span>
              {attention.services && attention.services.length > 0 && (
                <span className="rounded bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                  Precargado de consulta
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={handleAddItem}
              className="inline-flex items-center gap-1 rounded-lg bg-surface-container px-2.5 py-1 text-xs font-semibold text-primary hover:bg-surface-container-high transition-colors"
            >
              <span className="material-symbols-outlined text-[14px]">add</span>
              <span>Agregar servicio</span>
            </button>
          </div>

          <div className="space-y-2">
            {selectedItems.map((item, idx) => {
              const currentSrv = services.find((s) => s.id === item.service_id);
              const unitPrice = currentSrv ? parseFloat(currentSrv.price) : 0;
              const lineTotal = unitPrice * item.quantity;

              return (
                <div
                  key={idx}
                  className="flex items-center gap-3 rounded-xl border border-surface-container-high/60 bg-surface-container-low/40 p-2.5"
                >
                  <div className="flex-1">
                    <select
                      value={item.service_id}
                      onChange={(e) =>
                        handleUpdateItem(idx, parseInt(e.target.value, 10), item.quantity)
                      }
                      className="w-full rounded-lg bg-surface-container-lowest px-2.5 py-1.5 text-xs font-semibold text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
                    >
                      {services.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({formatMoney(s.price)})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="w-20">
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) =>
                        handleUpdateItem(idx, item.service_id, parseInt(e.target.value, 10) || 1)
                      }
                      className="w-full rounded-lg bg-surface-container-lowest px-2 py-1.5 text-center text-xs font-semibold text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
                      title="Cantidad"
                    />
                  </div>

                  <div className="w-24 text-right text-xs font-bold text-on-surface">
                    {formatMoney(lineTotal)}
                  </div>

                  {selectedItems.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(idx)}
                      className="text-on-surface-variant hover:text-error transition-colors p-1"
                      title="Quitar"
                    >
                      <span className="material-symbols-outlined text-[18px]">delete</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {clientErrors.items && (
            <span className="mt-1 block text-xs font-semibold text-error">
              {clientErrors.items}
            </span>
          )}
        </div>

        {/* 2. Subtotal & Discount Section (UC-20 Alt A) */}
        <div className="border-t border-surface-container-high/40 pt-3">
          <div className="flex justify-between text-sm font-semibold text-on-surface">
            <span>Subtotal:</span>
            <span>{formatMoney(subtotal)}</span>
          </div>

          {/* Discount Toggle */}
          <div className="mt-3 rounded-xl border border-surface-container-high/60 bg-surface-container-low p-3.5">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-on-surface">
              <input
                type="checkbox"
                checked={applyDiscount}
                onChange={(e) => setApplyDiscount(e.target.checked)}
                className="rounded text-primary focus:ring-primary"
              />
              <span>Aplicar descuento autorizado por Administrador (Alt A)</span>
            </label>

            {applyDiscount && (
              <div className="mt-3 space-y-3 border-t border-surface-container-high/40 pt-3 text-xs">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block font-semibold text-on-surface">
                      Monto de descuento (Bs) <span className="text-error">*</span>
                      <input
                        type="number"
                        step="0.01"
                        min="0.01"
                        max={subtotal}
                        value={discountAmount}
                        onChange={(e) => setDiscountAmount(e.target.value)}
                        placeholder="0.00"
                        className={inputClass}
                      />
                    </label>
                    {clientErrors.discount_amount && (
                      <span className="mt-1 block text-[11px] font-semibold text-error">
                        {clientErrors.discount_amount}
                      </span>
                    )}
                  </div>

                  <div>
                    <label className="block font-semibold text-on-surface">
                      Motivo del descuento <span className="text-error">*</span>
                      <input
                        type="text"
                        value={discountReason}
                        onChange={(e) => setDiscountReason(e.target.value)}
                        placeholder="Ej. Fidelidad, rescate animal, cortesía..."
                        className={inputClass}
                      />
                    </label>
                    {clientErrors.discount_reason && (
                      <span className="mt-1 block text-[11px] font-semibold text-error">
                        {clientErrors.discount_reason}
                      </span>
                    )}
                  </div>
                </div>

                {/* Admin credentials validation (A3) */}
                <div className="rounded-lg bg-surface-container p-3 border border-outline/20">
                  <p className="font-bold text-on-surface text-[11px] mb-2 uppercase tracking-wide">
                    Credenciales del Administrador Autorizante
                  </p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <div>
                      <input
                        type="text"
                        placeholder="Usuario administrador"
                        value={adminUsername}
                        onChange={(e) => setAdminUsername(e.target.value)}
                        className={inputClass}
                      />
                      {clientErrors.admin_username && (
                        <span className="mt-1 block text-[11px] font-semibold text-error">
                          {clientErrors.admin_username}
                        </span>
                      )}
                    </div>
                    <div>
                      <input
                        type="password"
                        placeholder="Contraseña administrador"
                        value={adminPassword}
                        onChange={(e) => setAdminPassword(e.target.value)}
                        className={inputClass}
                      />
                      {(clientErrors.admin_password || clientErrors['admin_password']) && (
                        <span className="mt-1 block text-[11px] font-semibold text-error">
                          {clientErrors.admin_password || clientErrors['admin_password']}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="mt-3 flex justify-between text-base font-bold text-on-surface">
            <span>Total a pagar:</span>
            <span className="text-primary">{formatMoney(total)}</span>
          </div>
        </div>

        {/* 3. Payment Method & Amount */}
        <div className="rounded-xl border border-surface-container-high/60 bg-surface-container-low p-4 space-y-3">
          <span className="block text-xs font-bold uppercase tracking-wider text-outline">
            Forma de Pago y Monto Recibido
          </span>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-on-surface">
                Método de pago <span className="text-error">*</span>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className={inputClass}
                >
                  {paymentMethods.map((pm) => (
                    <option key={pm.value} value={pm.value}>
                      {pm.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div>
              <label className="block text-xs font-semibold text-on-surface">
                Monto recibido (Bs) <span className="text-error">*</span>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  max={total}
                  value={displayedPaymentAmount}
                  onChange={(e) => {
                    setUserCustomAmount(true);
                    setPaymentAmount(e.target.value);
                  }}
                  className={inputClass}
                />
              </label>
              {(clientErrors.payment_amount || clientErrors['payment.amount']) && (
                <span className="mt-1 block text-[11px] font-semibold text-error">
                  {clientErrors.payment_amount || clientErrors['payment.amount']}
                </span>
              )}
            </div>
          </div>

          {/* Resulting Balance Pill */}
          <div className="mt-2 flex items-center justify-between rounded-lg bg-surface-container p-2.5 text-xs">
            <span className="text-on-surface-variant">Saldo restante resultante:</span>
            <span
              className={`font-bold ${
                liveBalance > 0 ? 'text-amber-800' : 'text-secondary'
              }`}
            >
              {formatMoney(liveBalance)}{' '}
              {liveBalance > 0 ? '(Pago Parcial)' : '(Pagada)'}
            </span>
          </div>
        </div>

        {clientErrors.cash && (
          <div className="rounded-xl bg-error-container p-3 text-xs font-bold text-on-error-container">
            {clientErrors.cash}
          </div>
        )}

        <ModalActions onClose={onClose} label="Guardar cobro y emitir comprobante" />
      </form>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// PAGAR SALDO MODAL (pago_parcial)
// ---------------------------------------------------------------------------

function PagarSaldoModal({
  attention,
  paymentMethods,
  onClose,
}: {
  attention: PendingAttention;
  paymentMethods: Option[];
  onClose: () => void;
}) {
  const maxBalance = parseFloat(attention.balance);

  const [method, setMethod] = useState(paymentMethods[0]?.value || 'efectivo');
  const [amount, setAmount] = useState(attention.balance);
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});

  const enteredAmount = parseFloat(amount || '0');
  const safeAmount = isNaN(enteredAmount) ? 0 : enteredAmount;
  const remaining = Math.max(0, maxBalance - safeAmount);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!attention.charge_id) return;

    if (safeAmount <= 0) {
      setClientErrors({ amount: 'El monto a pagar debe ser mayor a 0.' });
      return;
    }

    if (safeAmount > maxBalance) {
      setClientErrors({ amount: 'El monto no puede superar el saldo pendiente.' });
      return;
    }

    router.post(
      `/cobros/${attention.charge_id}/pagos`,
      {
        method,
        amount: safeAmount.toFixed(2),
      },
      {
        onSuccess: () => onClose(),
        onError: (errs) => setClientErrors(errs),
      }
    );
  };

  return (
    <Modal
      title={`Pagar Saldo: ${attention.pet.name} (${attention.owner.full_name})`}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="rounded-xl bg-surface-container-low p-4 text-xs">
          <div className="flex justify-between">
            <span className="text-on-surface-variant">Saldo pendiente actual:</span>
            <span className="text-base font-bold text-primary">
              {formatMoney(attention.balance)}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-on-surface">
              Método de pago <span className="text-error">*</span>
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                className={inputClass}
              >
                {paymentMethods.map((pm) => (
                  <option key={pm.value} value={pm.value}>
                    {pm.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold text-on-surface">
              Monto a abonar (Bs) <span className="text-error">*</span>
              <input
                type="number"
                step="0.01"
                min="0.01"
                max={maxBalance}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className={inputClass}
              />
            </label>
            {clientErrors.amount && (
              <span className="mt-1 block text-xs font-semibold text-error">
                {clientErrors.amount}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between rounded-lg bg-surface-container p-3 text-xs">
          <span className="text-on-surface-variant">Saldo resultante tras el pago:</span>
          <span
            className={`font-bold ${
              remaining > 0 ? 'text-amber-800' : 'text-secondary'
            }`}
          >
            {formatMoney(remaining)} {remaining === 0 ? '(Atención completada)' : ''}
          </span>
        </div>

        <ModalActions onClose={onClose} label="Registrar pago de saldo" />
      </form>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// CERRAR CAJA MODAL (S6, UC-28, RN-12)
// ---------------------------------------------------------------------------

function CerrarCajaModal({
  session,
  onClose,
}: {
  session: CashSession;
  onClose: () => void;
}) {
  const [countedCash, setCountedCash] = useState('');
  const [justification, setJustification] = useState('');
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});

  const expectedVal = parseFloat(session.expected_cash || '0');
  const countedVal = parseFloat(countedCash || '0');
  const isCountedEntered = countedCash.trim() !== '';
  const difference = isCountedEntered ? countedVal - expectedVal : 0;
  const hasDifference = isCountedEntered && Math.abs(difference) >= 0.01;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!isCountedEntered || isNaN(countedVal) || countedVal < 0) {
      setClientErrors({ counted_cash: 'Debe ingresar el efectivo contado en caja.' });
      return;
    }

    if (hasDifference && !justification.trim()) {
      setClientErrors({
        justification: 'Justifique la diferencia para cerrar la caja (RN-12).',
      });
      return;
    }

    router.post(
      '/caja/cerrar',
      {
        counted_cash: countedVal.toFixed(2),
        justification: hasDifference ? justification.trim() : null,
      },
      {
        onSuccess: () => {
          onClose();
        },
        onError: (errs) => {
          setClientErrors(errs);
        },
      }
    );
  };

  return (
    <Modal title="Cierre de Caja y Cuadre de Turno (RN-12)" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Session Totals Breakdown */}
        <div className="rounded-xl bg-surface-container-low p-4 text-xs space-y-2">
          <div className="flex justify-between">
            <span className="text-on-surface-variant">Monto inicial en caja:</span>
            <span className="font-semibold text-on-surface">
              {formatMoney(session.opening_amount)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-on-surface-variant">Cobros en efectivo del turno:</span>
            <span className="font-semibold text-on-surface">
              {formatMoney(session.cash_payments_total)}
            </span>
          </div>

          <div className="border-t border-surface-container-high/40 pt-2 flex justify-between font-bold text-sm text-secondary">
            <span>Efectivo esperado en caja:</span>
            <span>{formatMoney(session.expected_cash)}</span>
          </div>

          {/* Other methods summary */}
          <div className="border-t border-surface-container-high/40 pt-2 flex flex-wrap gap-2">
            {session.totals_by_method.map((tm) => (
              <span
                key={tm.method}
                className="rounded-md bg-surface-container px-2 py-0.5 text-[11px] text-on-surface-variant"
              >
                {tm.label}: <strong>{formatMoney(tm.total)}</strong>
              </span>
            ))}
          </div>
        </div>

        {/* Counted Cash Input */}
        <div>
          <label className="block text-sm font-semibold text-on-surface">
            Efectivo real contado en caja (Bs) <span className="text-error">*</span>
            <input
              type="number"
              step="0.01"
              min="0"
              required
              value={countedCash}
              onChange={(e) => setCountedCash(e.target.value)}
              placeholder="0.00"
              className={inputClass}
            />
          </label>
          <span className="mt-1 block text-xs text-on-surface-variant">
            Cuente los billetes y monedas físicos en la caja e ingrese el total real.
          </span>
          {clientErrors.counted_cash && (
            <span className="mt-1 block text-xs font-semibold text-error">
              {clientErrors.counted_cash}
            </span>
          )}
        </div>

        {/* Live Difference Display */}
        {isCountedEntered && (
          <div
            className={`rounded-xl p-3.5 text-xs font-semibold ${
              !hasDifference
                ? 'bg-secondary-container text-on-secondary-container'
                : difference < 0
                ? 'bg-error-container text-on-error-container'
                : 'bg-amber-100 text-amber-900'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[18px]">
                  {!hasDifference ? 'check_circle' : 'warning'}
                </span>
                <span>
                  {!hasDifference
                    ? 'Caja cuadrada exactamente'
                    : difference < 0
                    ? 'Faltante de efectivo'
                    : 'Sobrante de efectivo'}
                </span>
              </span>
              <span className="font-bold text-sm">
                {difference < 0 ? `- ${formatMoney(Math.abs(difference))}` : formatMoney(difference)}
              </span>
            </div>
          </div>
        )}

        {/* Justification Textarea (mandatory when diff != 0) */}
        {hasDifference && (
          <div>
            <label className="block text-sm font-semibold text-on-surface">
              Justificación de la diferencia <span className="text-error">*</span>
              <textarea
                rows={3}
                required
                value={justification}
                onChange={(e) => setJustification(e.target.value)}
                placeholder="Explique el motivo del faltante o sobrante detectado en el arqueo físico..."
                className={inputClass}
              />
            </label>
            <span className="mt-0.5 block text-[11px] text-on-surface-variant">
              Toda diferencia debe justificarse antes de cerrar el turno de caja (RN-12).
            </span>
            {clientErrors.justification && (
              <span className="mt-1 block text-xs font-semibold text-error">
                {clientErrors.justification}
              </span>
            )}
          </div>
        )}

        <ModalActions
          onClose={onClose}
          label="Confirmar cierre de caja"
        />
      </form>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// SHARED MODAL HELPERS
// ---------------------------------------------------------------------------

function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-surface-container-lowest p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-surface-container-high/40 pb-3">
          <h2 className="font-headline-md text-headline-md text-on-surface">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
}

function ModalActions({
  onClose,
  label,
  disabled = false,
}: {
  onClose: () => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <div className="mt-6 flex justify-end gap-2 border-t border-surface-container-high/40 pt-4">
      <button
        type="button"
        onClick={onClose}
        className="rounded-lg px-4 py-2 text-sm font-semibold text-on-surface-variant hover:bg-surface-container transition-colors"
      >
        Cancelar
      </button>
      <button
        type="submit"
        disabled={disabled}
        className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-on-primary hover:bg-primary/90 disabled:opacity-50 transition-colors"
      >
        {label}
      </button>
    </div>
  );
}
