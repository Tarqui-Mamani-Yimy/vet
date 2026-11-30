import React, { useMemo, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { SecurityLayout } from '../../Components/SecurityLayout';
import { CashSession, PageProps } from '../../types';
import { formatDateTime, formatMoney } from '../../utils/formatters';

interface HistorialProps extends PageProps {
  sessions?: CashSession[];
  filters?: {
    from: string;
    to: string;
  };
}

export default function Historial({
  sessions = [],
  filters = { from: '', to: '' },
}: HistorialProps) {
  const [fromDate, setFromDate] = useState(filters.from || '');
  const [toDate, setToDate] = useState(filters.to || '');

  const handleFilter = (e: React.FormEvent) => {
    e.preventDefault();
    router.get(
      '/caja/historial',
      {
        from: fromDate || undefined,
        to: toDate || undefined,
      },
      { preserveState: true }
    );
  };

  const handleClear = () => {
    setFromDate('');
    setToDate('');
    router.get('/caja/historial', {}, { preserveState: true });
  };

  // Metrics
  const totalCashCollected = useMemo(() => {
    return sessions.reduce((acc, s) => {
      const amt = parseFloat(s.cash_payments_total || '0');
      return acc + (isNaN(amt) ? 0 : amt);
    }, 0);
  }, [sessions]);

  const sessionsWithDiff = useMemo(() => {
    return sessions.filter((s) => {
      if (s.currencies && s.currencies.length > 0) {
        return s.currencies.some((c) => {
          if (c.difference === null) return false;
          const d = parseFloat(c.difference);
          return !isNaN(d) && Math.abs(d) >= 0.01;
        });
      }
      if (s.difference === null) return false;
      const d = parseFloat(s.difference);
      return !isNaN(d) && Math.abs(d) >= 0.01;
    });
  }, [sessions]);

  return (
    <SecurityLayout currentView="caja/historial">
      <Head title="Historial de Cierres de Caja - VetCare OS" />

      <div className="flex flex-col gap-space-lg">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-label-md text-label-md font-bold uppercase tracking-wider text-secondary">
              Administración de Caja
            </p>
            <h1 className="mt-1 font-display-lg text-display-lg text-on-surface">
              Historial de Cierres de Caja
            </h1>
            <p className="mt-2 text-sm text-on-surface-variant">
              Consulta de turnos, arqueos, diferencias justificadas y reportes de cierres por rango de fechas (UC-28 Alt B).
            </p>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={`/caja/historial/exportar?from=${encodeURIComponent(fromDate)}&to=${encodeURIComponent(toDate)}&format=pdf`}
              download
              className="inline-flex items-center gap-1.5 rounded-xl border border-surface-container-high bg-surface-container-lowest px-3.5 py-2 text-xs font-bold text-on-surface shadow-xs hover:bg-surface-container transition-colors"
              title="Descargar reporte en formato PDF"
            >
              <span className="material-symbols-outlined text-[18px] text-error">picture_as_pdf</span>
              <span>Exportar PDF</span>
            </a>
            <a
              href={`/caja/historial/exportar?from=${encodeURIComponent(fromDate)}&to=${encodeURIComponent(toDate)}&format=xlsx`}
              download
              className="inline-flex items-center gap-1.5 rounded-xl border border-surface-container-high bg-surface-container-lowest px-3.5 py-2 text-xs font-bold text-on-surface shadow-xs hover:bg-surface-container transition-colors"
              title="Descargar datos en formato Excel"
            >
              <span className="material-symbols-outlined text-[18px] text-secondary">table_view</span>
              <span>Exportar Excel</span>
            </a>
          </div>
        </div>

        {/* Filters Bar */}
        <form
          onSubmit={handleFilter}
          className="flex flex-wrap items-end gap-3 rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-4 shadow-xs"
        >
          <div>
            <label className="block text-xs font-semibold text-on-surface">
              Fecha Desde
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="mt-1 block rounded-lg bg-surface-container-low px-3 py-2 text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold text-on-surface">
              Fecha Hasta
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="mt-1 block rounded-lg bg-surface-container-low px-3 py-2 text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </label>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-on-primary shadow-xs hover:bg-primary/90 transition-colors"
            >
              <span className="material-symbols-outlined text-[16px]">filter_alt</span>
              <span>Filtrar</span>
            </button>

            {(fromDate || toDate) && (
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1.5 rounded-xl bg-surface-container px-3 py-2 text-xs font-semibold text-on-surface hover:bg-surface-container-high transition-colors"
              >
                <span className="material-symbols-outlined text-[16px]">clear</span>
                <span>Limpiar</span>
              </button>
            )}
          </div>
        </form>

        {/* Metrics KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-4 shadow-xs">
            <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
              Turnos en Periodo
            </p>
            <p className="mt-1 text-2xl font-bold text-on-surface">{sessions.length}</p>
          </div>

          <div className="rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-4 shadow-xs">
            <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
              Efectivo Recaudado
            </p>
            <p className="mt-1 text-2xl font-bold text-primary">
              {formatMoney(totalCashCollected)}
            </p>
          </div>

          <div className="rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-4 shadow-xs">
            <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
              Cierres con Diferencia / Descuadre
            </p>
            <p
              className={`mt-1 text-2xl font-bold ${
                sessionsWithDiff.length > 0 ? 'text-error' : 'text-secondary'
              }`}
            >
              {sessionsWithDiff.length}
            </p>
          </div>
        </div>

        {/* Sessions Table */}
        <section className="overflow-hidden rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface-container-low text-xs font-semibold uppercase text-on-surface-variant">
                <tr>
                  <th className="p-4">Turno</th>
                  <th className="p-4">Cajero(a)</th>
                  <th className="p-4">Apertura</th>
                  <th className="p-4">Cierre</th>
                  <th className="p-4">Monto Inicial</th>
                  <th className="p-4">Esperado</th>
                  <th className="p-4">Contado</th>
                  <th className="p-4">Diferencia</th>
                  <th className="p-4">Estado</th>
                  <th className="p-4 text-right">Reporte</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container-high/30">
                {sessions.map((s) => {
                  const diffVal = s.difference !== null ? parseFloat(s.difference) : 0;
                  const isExact = s.difference !== null && Math.abs(diffVal) < 0.01;
                  const isShortage = s.difference !== null && diffVal < -0.009;
                  const usdCurrency = s.currencies?.find((c) => c.currency === 'USD');
                  const usdDiffVal =
                    usdCurrency && usdCurrency.difference !== null
                      ? parseFloat(usdCurrency.difference)
                      : 0;
                  const usdIsExact =
                    usdCurrency !== undefined &&
                    usdCurrency.difference !== null &&
                    Math.abs(usdDiffVal) < 0.01;
                  const usdIsShortage =
                    usdCurrency !== undefined &&
                    usdCurrency.difference !== null &&
                    usdDiffVal < -0.009;

                  return (
                    <tr key={s.id} className="hover:bg-surface-container-low/40 transition-colors">
                      <td className="p-4 font-mono text-xs font-bold text-on-surface">
                        #CAJA-{s.id.toString().padStart(5, '0')}
                      </td>
                      <td className="p-4 font-medium text-on-surface">
                        {s.receptionist.name}
                      </td>
                      <td className="p-4 text-xs text-on-surface-variant">
                        {formatDateTime(s.opened_at)}
                      </td>
                      <td className="p-4 text-xs text-on-surface-variant">
                        {s.closed_at ? formatDateTime(s.closed_at) : 'En curso'}
                      </td>
                      <td className="p-4 text-xs font-semibold text-on-surface">
                        <span>{formatMoney(s.opening_amount)}</span>
                        {usdCurrency && (
                          <span className="block text-[11px] font-medium text-on-surface-variant">
                            {formatMoney(usdCurrency.opening, usdCurrency.symbol)}
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-xs font-semibold text-on-surface">
                        <span>{formatMoney(s.expected_cash)}</span>
                        {usdCurrency && (
                          <span className="block text-[11px] font-medium text-on-surface-variant">
                            {formatMoney(usdCurrency.expected, usdCurrency.symbol)}
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-xs font-semibold text-on-surface">
                        <span>{s.counted_cash !== null ? formatMoney(s.counted_cash) : '—'}</span>
                        {usdCurrency && usdCurrency.counted !== null && (
                          <span className="block text-[11px] font-medium text-on-surface-variant">
                            {formatMoney(usdCurrency.counted, usdCurrency.symbol)}
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-xs">
                        {s.difference !== null ? (
                          <div className="flex flex-col gap-0.5">
                            <span
                              className={`inline-flex items-center gap-1 font-bold ${
                                isExact
                                  ? 'text-secondary'
                                  : isShortage
                                  ? 'text-error'
                                  : 'text-amber-800'
                              }`}
                            >
                              <span className="material-symbols-outlined text-[14px]">
                                {isExact ? 'check_circle' : 'warning'}
                              </span>
                              <span>
                                {isShortage && '- '}
                                {formatMoney(Math.abs(diffVal))}
                              </span>
                            </span>
                            {usdCurrency && usdCurrency.difference !== null && (
                              <span
                                className={`inline-flex items-center gap-1 text-[11px] font-bold ${
                                  usdIsExact
                                    ? 'text-secondary'
                                    : usdIsShortage
                                    ? 'text-error'
                                    : 'text-amber-800'
                                }`}
                              >
                                <span className="material-symbols-outlined text-[13px]">
                                  {usdIsExact ? 'check_circle' : 'warning'}
                                </span>
                                <span>
                                  {usdIsShortage && '- '}
                                  {formatMoney(Math.abs(usdDiffVal), usdCurrency.symbol)}
                                </span>
                              </span>
                            )}
                            {s.justification && (
                              <span
                                className="text-[10px] text-on-surface-variant truncate max-w-[150px]"
                                title={s.justification}
                              >
                                {s.justification}
                              </span>
                            )}
                          </div>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="p-4">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            s.status === 'cerrada'
                              ? 'bg-surface-container-high text-on-surface'
                              : 'bg-secondary-container text-on-secondary-container'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              s.status === 'cerrada' ? 'bg-outline' : 'bg-secondary'
                            }`}
                          />
                          <span>{s.status_label}</span>
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <Link
                          href={`/caja/${s.id}`}
                          className="inline-flex items-center gap-1 rounded-lg bg-surface-container px-2.5 py-1.5 text-xs font-semibold text-primary hover:bg-surface-container-high transition-colors"
                        >
                          <span>Ver reporte</span>
                          <span className="material-symbols-outlined text-[14px]">
                            arrow_forward
                          </span>
                        </Link>
                      </td>
                    </tr>
                  );
                })}

                {sessions.length === 0 && (
                  <tr>
                    <td
                      colSpan={10}
                      className="p-12 text-center text-sm text-on-surface-variant"
                    >
                      No se encontraron cierres de caja en el periodo seleccionado.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </SecurityLayout>
  );
}
