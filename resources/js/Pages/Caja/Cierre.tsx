import React from 'react';
import { Head, Link } from '@inertiajs/react';
import {
  CashCountRow,
  CashCurrencySummary,
  CashSession,
  Charge,
  ClinicSettings,
  PageProps,
} from '../../types';
import { formatDateTime, formatMoney } from '../../utils/formatters';

interface CierreProps extends PageProps {
  clinic: ClinicSettings;
  session: CashSession;
  charges?: Charge[];
}

export default function Cierre({ clinic, session, charges = [] }: CierreProps) {
  const handlePrint = () => {
    window.print();
  };

  const currencies: CashCurrencySummary[] =
    session.currencies && session.currencies.length > 0
      ? session.currencies
      : [
          {
            currency: 'BOB',
            label: 'Bolivianos',
            symbol: 'Bs',
            opening: session.opening_amount,
            expected: session.expected_cash,
            counted: session.counted_cash,
            difference: session.difference,
            opening_counts: [],
            closing_counts: [],
          },
        ];

  return (
    <div className="min-h-screen bg-surface py-8 text-on-surface antialiased print:bg-white print:py-0 print:text-black">
      <Head title={`Cierre de Caja #CAJA-${session.id.toString().padStart(5, '0')}`} />

      {/* Top Action Bar (hidden on print) */}
      <div className="no-print mx-auto mb-6 flex max-w-4xl items-center justify-between px-4">
        <Link
          href="/caja"
          className="inline-flex items-center gap-1.5 rounded-lg bg-surface-container px-3.5 py-2 text-xs font-semibold text-on-surface hover:bg-surface-container-high transition-colors"
        >
          <span className="material-symbols-outlined text-[16px]">arrow_back</span>
          <span>Volver a caja</span>
        </Link>

        <button
          type="button"
          onClick={handlePrint}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-on-primary shadow-sm hover:bg-primary/90 transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">print</span>
          <span>Imprimir reporte / Guardar PDF</span>
        </button>
      </div>

      {/* Printable Sheet */}
      <div className="mx-auto max-w-4xl rounded-2xl border border-surface-container-high/80 bg-white p-8 shadow-md print:max-w-none print:rounded-none print:border-none print:p-0 print:shadow-none">
        {/* Clinic Header */}
        <header className="border-b-2 border-primary/20 pb-6 print:border-black/30">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div className="flex items-center gap-3">
              {clinic?.logo_url ? (
                <img
                  src={clinic.logo_url}
                  alt={clinic?.name || 'Logo de la clínica'}
                  className="h-14 w-14 rounded-2xl object-contain border border-surface-container-high/60 p-1 print:border print:border-black"
                />
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-on-primary print:border print:border-black">
                  <span className="material-symbols-outlined text-[32px]">point_of_sale</span>
                </div>
              )}
              <div>
                <h1 className="text-xl font-bold tracking-tight text-primary print:text-black">
                  {clinic?.name || 'Clínica Veterinaria VetCare'}
                </h1>
                <p className="text-xs text-on-surface-variant print:text-neutral-700">
                  {clinic?.address || 'Dirección de la clínica veterinaria'}
                </p>
                <p className="text-xs text-on-surface-variant print:text-neutral-700">
                  NIT: {clinic?.nit || '—'} · Teléfono: {clinic?.phone || '—'}
                </p>
              </div>
            </div>

            <div className="text-left sm:text-right">
              <span className="inline-block rounded-md bg-primary/10 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-primary print:border print:border-black print:bg-white print:text-black">
                Reporte de Cierre de Caja
              </span>
              <p className="mt-1 font-mono text-xs font-bold text-on-surface print:text-black">
                Folio: #CAJA-{session.id.toString().padStart(5, '0')}
              </p>
              <p className="text-xs text-on-surface-variant print:text-neutral-700">
                Estado: <strong className="text-on-surface print:text-black">{session.status_label}</strong>
              </p>
            </div>
          </div>
        </header>

        {/* Turn Meta Box */}
        <section className="my-6 rounded-xl border border-surface-container-high/60 bg-surface-container-low/40 p-4 text-xs print:border-black/20 print:bg-neutral-50/50">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <span className="block text-[11px] font-bold uppercase tracking-wider text-outline print:text-black">
                Cajero(a) Responsable
              </span>
              <p className="text-sm font-bold text-on-surface print:text-black">
                {session.receptionist.name}
              </p>
            </div>

            <div>
              <span className="block text-[11px] font-bold uppercase tracking-wider text-outline print:text-black">
                Fecha y Hora de Apertura
              </span>
              <p className="text-xs font-medium text-on-surface print:text-black">
                {formatDateTime(session.opened_at)}
              </p>
            </div>

            <div>
              <span className="block text-[11px] font-bold uppercase tracking-wider text-outline print:text-black">
                Fecha y Hora de Cierre
              </span>
              <p className="text-xs font-medium text-on-surface print:text-black">
                {session.closed_at ? formatDateTime(session.closed_at) : 'En curso'}
              </p>
            </div>
          </div>
        </section>

        {/* Arqueo de Efectivo por Moneda (RN-12, S11) */}
        <section className="my-6 space-y-6">
          <h2 className="text-xs font-bold uppercase tracking-wider text-outline print:text-black">
            Arqueo de Efectivo y Comparación (RN-12)
          </h2>

          {currencies.map((curr) => {
            const diffNum = curr.difference !== null ? parseFloat(curr.difference) : 0;
            const isExact = curr.difference !== null && Math.abs(diffNum) < 0.01;
            const isShortage = curr.difference !== null && diffNum < -0.009;
            const isSurplus = curr.difference !== null && diffNum > 0.009;

            return (
              <div key={curr.currency} className="space-y-3 print:break-inside-avoid">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-on-surface print:text-black">
                    {curr.label} ({curr.symbol})
                  </h3>
                </div>

                <div className="overflow-hidden rounded-xl border border-surface-container-high/80 print:border-black/30">
                  <table className="w-full text-left text-xs">
                    <tbody className="divide-y divide-surface-container-high/40 print:divide-black/20">
                      <tr>
                        <td className="p-3 text-on-surface-variant print:text-neutral-700">
                          Monto inicial en efectivo al abrir turno:
                        </td>
                        <td className="p-3 text-right font-semibold text-on-surface print:text-black">
                          {formatMoney(curr.opening, curr.symbol)}
                        </td>
                      </tr>
                      {curr.currency === 'BOB' && (
                        <tr>
                          <td className="p-3 text-on-surface-variant print:text-neutral-700">
                            (+) Total de cobros en efectivo registrados durante el turno:
                          </td>
                          <td className="p-3 text-right font-semibold text-on-surface print:text-black">
                            {formatMoney(session.cash_payments_total, curr.symbol)}
                          </td>
                        </tr>
                      )}
                      <tr className="bg-surface-container-low font-bold print:bg-neutral-100">
                        <td className="p-3 text-on-surface print:text-black">
                          {curr.currency === 'BOB'
                            ? '(=) Efectivo esperado en caja (Monto inicial + Cobros en efectivo):'
                            : '(=) Efectivo esperado en caja:'}
                        </td>
                        <td className="p-3 text-right text-sm text-primary print:text-black">
                          {formatMoney(curr.expected, curr.symbol)}
                        </td>
                      </tr>
                      <tr>
                        <td className="p-3 font-semibold text-on-surface print:text-black">
                          Efectivo físico real contado al cierre:
                        </td>
                        <td className="p-3 text-right text-sm font-bold text-on-surface print:text-black">
                          {curr.counted !== null
                            ? formatMoney(curr.counted, curr.symbol)
                            : '—'}
                        </td>
                      </tr>
                      <tr
                        className={`font-bold ${
                          curr.difference === null
                            ? 'bg-surface-container-low text-on-surface'
                            : isExact
                            ? 'bg-secondary-container/40 text-on-secondary-container'
                            : isShortage
                            ? 'bg-error-container/40 text-on-error-container'
                            : 'bg-amber-100 text-amber-950'
                        }`}
                      >
                        <td className="p-3">
                          Diferencia de arqueo (Contado vs Esperado):
                        </td>
                        <td className="p-3 text-right text-sm">
                          {curr.difference !== null ? (
                            <span>
                              {isShortage && '- '}
                              {formatMoney(Math.abs(diffNum), curr.symbol)}
                              {isExact && ' (Cuadrada)'}
                              {isShortage && ' (Faltante)'}
                              {isSurplus && ' (Sobrante)'}
                            </span>
                          ) : (
                            '—'
                          )}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Opening and Closing Denomination Tables */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 print:grid-cols-2">
                  <DenominationCountTable
                    title={`Detalle de apertura (${curr.symbol})`}
                    symbol={curr.symbol}
                    rows={curr.opening_counts}
                    total={curr.opening}
                  />
                  <DenominationCountTable
                    title={`Detalle de cierre (${curr.symbol})`}
                    symbol={curr.symbol}
                    rows={curr.closing_counts}
                    total={curr.counted}
                  />
                </div>
              </div>
            );
          })}

          {/* Justification if diff != 0 */}
          {session.justification && (
            <div className="mt-3 rounded-xl border border-surface-container-high/80 bg-surface-container-low p-4 text-xs print:border-black/20 print:bg-neutral-50/50">
              <span className="block font-bold uppercase tracking-wider text-outline print:text-black">
                Justificación de la diferencia registrada (RN-12)
              </span>
              <p className="mt-1 text-on-surface print:text-black italic">
                "{session.justification}"
              </p>
            </div>
          )}
        </section>

        {/* Breakdown by Payment Method */}
        <section className="my-6">
          <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-outline print:text-black">
            Recaudación por Método de Pago
          </h2>

          <div className="overflow-hidden rounded-xl border border-surface-container-high/80 print:border-black/30">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-container-low uppercase tracking-wider text-on-surface-variant font-semibold print:bg-neutral-100 print:text-black">
                <tr>
                  <th className="p-3">Método de Pago</th>
                  <th className="p-3 text-right">Monto Recaudado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container-high/40 print:divide-black/20">
                {session.totals_by_method.map((tm) => (
                  <tr key={tm.method}>
                    <td className="p-3 font-medium text-on-surface print:text-black">
                      {tm.label}
                    </td>
                    <td className="p-3 text-right font-bold text-on-surface print:text-black">
                      {formatMoney(tm.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Detailed Charges if present */}
        {charges && charges.length > 0 && (
          <section className="my-6">
            <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-outline print:text-black">
              Detalle de Atenciones Cobradas en el Turno
            </h2>

            <div className="overflow-hidden rounded-xl border border-surface-container-high/80 print:border-black/30">
              <table className="w-full text-left text-xs">
                <thead className="bg-surface-container-low uppercase tracking-wider text-on-surface-variant font-semibold print:bg-neutral-100 print:text-black">
                  <tr>
                    <th className="p-2.5">Folio</th>
                    <th className="p-2.5">Paciente</th>
                    <th className="p-2.5">Propietario</th>
                    <th className="p-2.5 text-right">Total</th>
                    <th className="p-2.5 text-right">Pagado</th>
                    <th className="p-2.5 text-right">Saldo</th>
                    <th className="p-2.5 text-center">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container-high/40 print:divide-black/20">
                  {charges.map((c) => (
                    <tr key={c.id}>
                      <td className="p-2.5 font-mono text-on-surface print:text-black">
                        #{c.id.toString().padStart(6, '0')}
                      </td>
                      <td className="p-2.5 font-medium text-on-surface print:text-black">
                        {c.pet.name}
                      </td>
                      <td className="p-2.5 text-on-surface-variant print:text-neutral-700">
                        {c.owner.full_name}
                      </td>
                      <td className="p-2.5 text-right font-medium text-on-surface print:text-black">
                        {formatMoney(c.total)}
                      </td>
                      <td className="p-2.5 text-right font-bold text-on-surface print:text-black">
                        {formatMoney(c.paid_total)}
                      </td>
                      <td className="p-2.5 text-right font-medium text-on-surface print:text-black">
                        {formatMoney(c.balance)}
                      </td>
                      <td className="p-2.5 text-center text-on-surface print:text-black">
                        {c.payment_status_label}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Signatures Footer */}
        <footer className="mt-12 border-t border-surface-container-high/60 pt-8 print:mt-16 print:border-black/30">
          <div className="grid grid-cols-2 gap-8 text-center text-xs">
            <div>
              <div className="mx-auto mb-2 w-48 border-b border-outline/50 print:border-black" />
              <p className="font-bold text-on-surface print:text-black">
                {session.receptionist.name}
              </p>
              <p className="text-[11px] text-on-surface-variant print:text-neutral-700">
                Firma Cajero(a) Responsable
              </p>
            </div>

            <div>
              <div className="mx-auto mb-2 w-48 border-b border-outline/50 print:border-black" />
              <p className="font-bold text-on-surface print:text-black">
                Firma Administración / Supervisión
              </p>
              <p className="text-[11px] text-on-surface-variant print:text-neutral-700">
                Conformidad de Arqueo y Recepción de Fondos
              </p>
            </div>
          </div>

          <p className="mt-8 text-center text-[10px] text-outline print:text-neutral-600">
            Reporte oficial emitido bajo la regla de negocio RN-12. Una caja cerrada no puede ser reabierta ni modificada.
          </p>
        </footer>
      </div>
    </div>
  );
}

function DenominationCountTable({
  title,
  symbol,
  rows,
  total,
}: {
  title: string;
  symbol: string;
  rows: CashCountRow[];
  total: string | null;
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-surface-container-high/80 print:border-black/30">
      <div className="border-b border-surface-container-high/40 bg-surface-container-low px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-on-surface-variant print:border-black/20 print:bg-neutral-100 print:text-black">
        {title}
      </div>

      {rows.length === 0 ? (
        <p className="p-3 text-xs text-on-surface-variant italic print:text-neutral-700">
          Sin detalle por denominación
        </p>
      ) : (
        <table className="w-full text-left text-xs">
          <thead className="border-b border-surface-container-high/40 bg-surface-container-low/50 text-[11px] font-semibold uppercase text-on-surface-variant print:border-black/20 print:bg-neutral-50 print:text-black">
            <tr>
              <th className="px-3 py-2">Denominación</th>
              <th className="px-3 py-2 text-right">Cantidad</th>
              <th className="px-3 py-2 text-right">Subtotal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-container-high/30 print:divide-black/15">
            {rows.map((row) => (
              <tr key={row.denomination}>
                <td className="px-3 py-1.5 font-medium text-on-surface print:text-black">
                  {formatMoney(row.denomination, symbol)}
                </td>
                <td className="px-3 py-1.5 text-right font-mono text-on-surface print:text-black">
                  {row.quantity}
                </td>
                <td className="px-3 py-1.5 text-right font-semibold text-on-surface print:text-black">
                  {formatMoney(row.subtotal, symbol)}
                </td>
              </tr>
            ))}
          </tbody>
          {total !== null && (
            <tfoot className="border-t border-surface-container-high/60 bg-surface-container-low/70 font-bold print:border-black/30 print:bg-neutral-100">
              <tr>
                <td colSpan={2} className="px-3 py-2 text-on-surface print:text-black">
                  Total
                </td>
                <td className="px-3 py-2 text-right text-on-surface print:text-black">
                  {formatMoney(total, symbol)}
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      )}
    </div>
  );
}
