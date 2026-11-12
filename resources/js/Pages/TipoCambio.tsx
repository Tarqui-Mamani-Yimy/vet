import React, { useMemo, useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { SecurityLayout } from '../Components/SecurityLayout';
import { ExchangeRate, ExchangeRateHistoryPoint, PageProps } from '../types';
import { formatDateTime } from '../utils/formatters';

interface TipoCambioProps extends PageProps {
  current: ExchangeRate | null;
  stale?: boolean;
  message?: string | null;
  history?: ExchangeRateHistoryPoint[];
  filters?: {
    from: string;
    to: string;
  };
}

function formatRate(val: string | number | null | undefined): string {
  if (val === null || val === undefined || val === '') return '—';
  const num = typeof val === 'string' ? parseFloat(val) : val;
  if (isNaN(num)) return '—';
  return `Bs ${num.toLocaleString('es-BO', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}`;
}

export default function TipoCambio({
  current,
  stale = false,
  message = null,
  history = [],
  filters = { from: '', to: '' },
}: TipoCambioProps) {
  const [fromDate, setFromDate] = useState(filters.from || '');
  const [toDate, setToDate] = useState(filters.to || '');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Currency Converter State
  const currentRateNum = current?.rate ? parseFloat(String(current.rate)) : 0;
  const [usdInput, setUsdInput] = useState('100');
  const [bobInput, setBobInput] = useState(
    currentRateNum > 0 ? (100 * currentRateNum).toFixed(2) : '0.00'
  );

  const handleUsdChange = (val: string) => {
    setUsdInput(val);
    const parsed = parseFloat(val);
    if (!isNaN(parsed) && currentRateNum > 0) {
      setBobInput((parsed * currentRateNum).toFixed(2));
    } else {
      setBobInput('');
    }
  };

  const handleBobChange = (val: string) => {
    setBobInput(val);
    const parsed = parseFloat(val);
    if (!isNaN(parsed) && currentRateNum > 0) {
      setUsdInput((parsed / currentRateNum).toFixed(2));
    } else {
      setUsdInput('');
    }
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    router.post(
      '/tipo-cambio/actualizar',
      {},
      {
        preserveScroll: true,
        onFinish: () => setIsRefreshing(false),
      }
    );
  };

  const handleFilter = (e: React.FormEvent) => {
    e.preventDefault();
    router.get(
      '/tipo-cambio',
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
    router.get('/tipo-cambio', {}, { preserveState: true });
  };

  // Variation calculations
  const varNum =
    current?.variation !== null && current?.variation !== undefined
      ? parseFloat(String(current.variation))
      : 0;
  const varPct =
    current?.variation_percent !== null && current?.variation_percent !== undefined
      ? parseFloat(String(current.variation_percent))
      : 0;
  const isPositive = varNum > 0.0001;
  const isNegative = varNum < -0.0001;

  // Chart preparation
  const chartPoints = useMemo(() => {
    return history
      .map((h) => ({
        date: h.fetched_at,
        rate: typeof h.rate === 'string' ? parseFloat(h.rate) : h.rate,
      }))
      .filter((p) => !isNaN(p.rate));
  }, [history]);

  const { minRate, maxRate, range } = useMemo(() => {
    if (chartPoints.length === 0) return { minRate: 0, maxRate: 0, range: 1 };
    const rates = chartPoints.map((p) => p.rate);
    const min = Math.min(...rates);
    const max = Math.max(...rates);
    const r = max - min || 1;
    return { minRate: min, maxRate: max, range: r };
  }, [chartPoints]);

  return (
    <SecurityLayout currentView="tipo-cambio">
      <Head title="Tipo de Cambio - VetCare OS" />

      <div className="flex flex-col gap-space-lg">
        {/* Top Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-label-md text-label-md font-bold uppercase tracking-wider text-secondary">
              Cotización Referencial de Mercado (RN-10)
            </p>
            <h1 className="mt-1 font-display-lg text-display-lg text-on-surface">
              Tipo de Cambio Bs / USD
            </h1>
            <p className="mt-2 text-sm text-on-surface-variant">
              Cotización en tiempo real calculada sobre anuncios P2P (USDT/BOB) de Binance (UC-25, RU-ADM-12).
            </p>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-on-primary shadow-xs transition-colors hover:bg-primary/90 disabled:opacity-50 cursor-pointer"
          >
            <span
              className={`material-symbols-outlined text-[18px] ${
                isRefreshing ? 'animate-spin' : ''
              }`}
            >
              refresh
            </span>
            <span>{isRefreshing ? 'Actualizando...' : 'Actualizar cotización'}</span>
          </button>
        </div>

        {/* Stale Warning Banner (E1) */}
        {(stale || message) && (
          <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-950 shadow-xs">
            <span className="material-symbols-outlined mt-0.5 text-[22px] text-amber-700">
              warning
            </span>
            <div>
              <p className="font-bold text-sm">
                {message || 'Cotización no actualizada (E1)'}
              </p>
              <p className="text-xs text-amber-800 mt-0.5">
                No se pudo obtener una respuesta reciente de la API de Binance P2P. Se muestra la última cotización almacenada como valor referencial.
              </p>
            </div>
          </div>
        )}

        {/* Current Rate KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {/* Main Reference Rate */}
          <div className="rounded-2xl border-2 border-primary/20 bg-surface-container-lowest p-6 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-outline">
                Cotización Referencial (Bs/USD)
              </span>
              {/* Variation Pill */}
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                  isPositive
                    ? 'bg-emerald-100 text-emerald-800'
                    : isNegative
                    ? 'bg-rose-100 text-rose-800'
                    : 'bg-surface-container text-on-surface-variant'
                }`}
                title="Variación respecto al día anterior"
              >
                <span className="material-symbols-outlined text-[14px]">
                  {isPositive ? 'trending_up' : isNegative ? 'trending_down' : 'trending_flat'}
                </span>
                <span>
                  {isPositive ? `+${varNum.toFixed(2)}` : varNum.toFixed(2)} ({isPositive ? `+${varPct.toFixed(2)}` : varPct.toFixed(2)}%)
                </span>
              </span>
            </div>

            <p className="mt-3 text-3xl font-extrabold text-primary">
              {current?.rate ? formatRate(current.rate) : '—'}
            </p>

            <p className="mt-2 text-xs text-on-surface-variant">
              Actualizado: {current?.fetched_at ? formatDateTime(current.fetched_at) : 'Sin registro'}
            </p>
          </div>

          {/* Buy Average */}
          <div className="rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-6 shadow-xs">
            <span className="text-xs font-semibold uppercase tracking-wider text-outline">
              Compra Promedio (P2P)
            </span>
            <p className="mt-3 text-2xl font-bold text-on-surface">
              {current?.buy_average ? formatRate(current.buy_average) : '—'}
            </p>
            <p className="mt-2 text-xs text-on-surface-variant">
              Promedio de anuncios de compra USDT/BOB en Binance
            </p>
          </div>

          {/* Sell Average */}
          <div className="rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-6 shadow-xs">
            <span className="text-xs font-semibold uppercase tracking-wider text-outline">
              Venta Promedio (P2P)
            </span>
            <p className="mt-3 text-2xl font-bold text-on-surface">
              {current?.sell_average ? formatRate(current.sell_average) : '—'}
            </p>
            <p className="mt-2 text-xs text-on-surface-variant">
              Promedio de anuncios de venta USDT/BOB en Binance
            </p>
          </div>
        </div>

        {/* Currency Converter (Alt B, RN-10) */}
        <section className="rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-surface-container-high/40 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary-container text-on-secondary-container">
                <span className="material-symbols-outlined text-[24px]">calculate</span>
              </div>
              <div>
                <h2 className="text-base font-bold text-on-surface">
                  Conversor de Divisas USD ↔ Bolivianos
                </h2>
                <p className="text-xs text-on-surface-variant">
                  Cálculo bidireccional instantáneo con la cotización referencial activa (Alt B).
                </p>
              </div>
            </div>

            {/* Mandatory RN-10 Pill */}
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-950">
              <span className="material-symbols-outlined text-[16px] text-amber-700">
                info
              </span>
              <span>Valor referencial (RN-10)</span>
            </span>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-outline">
                Dólares Estadounidenses (USD $)
                <div className="relative mt-1.5">
                  <span className="absolute left-3.5 top-2.5 text-sm font-bold text-on-surface-variant">
                    $
                  </span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={usdInput}
                    onChange={(e) => handleUsdChange(e.target.value)}
                    placeholder="100.00"
                    className="w-full rounded-xl bg-surface-container-low pl-8 pr-4 py-2.5 text-base font-bold text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </label>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-outline">
                Bolivianos (BOB Bs)
                <div className="relative mt-1.5">
                  <span className="absolute left-3.5 top-2.5 text-xs font-bold text-on-surface-variant">
                    Bs
                  </span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={bobInput}
                    onChange={(e) => handleBobChange(e.target.value)}
                    placeholder="0.00"
                    className="w-full rounded-xl bg-surface-container-low pl-9 pr-4 py-2.5 text-base font-bold text-primary focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </label>
            </div>
          </div>

          <p className="mt-4 text-[11px] text-on-surface-variant bg-surface-container-low p-3 rounded-xl border border-surface-container-high/40">
            <strong>Regla de negocio RN-10:</strong> El tipo de cambio Bs/USD se obtiene como referencia de mercado y es únicamente informativo. No modifica automáticamente las tarifas ni los cobros de la clínica, los cuales se registran exclusivamente en bolivianos.
          </p>
        </section>

        {/* History Section: Filter, SVG Chart and Table (Alt A) */}
        <section className="rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-6 shadow-xs">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center border-b border-surface-container-high/40 pb-4">
            <div>
              <h2 className="text-base font-bold text-on-surface">
                Historial y Evolución de la Cotización (Alt A)
              </h2>
              <p className="text-xs text-on-surface-variant">
                Tendencia histórica del tipo de cambio P2P almacenado en el sistema.
              </p>
            </div>

            {/* Date Filters Form */}
            <form onSubmit={handleFilter} className="flex flex-wrap items-center gap-2">
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="rounded-lg bg-surface-container-low px-2.5 py-1.5 text-xs text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
                title="Desde"
              />
              <span className="text-xs text-on-surface-variant">a</span>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="rounded-lg bg-surface-container-low px-2.5 py-1.5 text-xs text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
                title="Hasta"
              />
              <button
                type="submit"
                className="rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-on-primary hover:bg-primary/90 transition-colors"
              >
                Filtrar
              </button>
              {(fromDate || toDate) && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="rounded-lg bg-surface-container px-2.5 py-1.5 text-xs font-semibold text-on-surface hover:bg-surface-container-high"
                >
                  Limpiar
                </button>
              )}
            </form>
          </div>

          {/* SVG Trend Chart */}
          {chartPoints.length > 1 ? (
            <div className="mt-6">
              <div className="flex items-center justify-between text-xs text-on-surface-variant mb-2">
                <span>Evolución (Máx: {formatRate(maxRate)})</span>
                <span>Mín: {formatRate(minRate)}</span>
              </div>
              <div className="w-full overflow-hidden rounded-xl bg-surface-container-low p-4">
                <svg
                  viewBox="0 0 600 200"
                  className="w-full h-48 overflow-visible"
                  preserveAspectRatio="none"
                >
                  <defs>
                    <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#005c55" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#005c55" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal grid lines */}
                  <line x1="30" y1="20" x2="580" y2="20" stroke="#e0e0e0" strokeDasharray="3 3" />
                  <line x1="30" y1="100" x2="580" y2="100" stroke="#e0e0e0" strokeDasharray="3 3" />
                  <line x1="30" y1="180" x2="580" y2="180" stroke="#e0e0e0" strokeDasharray="3 3" />

                  {/* Area fill */}
                  <polygon
                    fill="url(#chartGradient)"
                    points={`30,180 ${chartPoints
                      .map((p, idx) => {
                        const x = 30 + (idx / (chartPoints.length - 1)) * 550;
                        const y = 180 - ((p.rate - minRate) / range) * 160;
                        return `${x},${y}`;
                      })
                      .join(' ')} 580,180`}
                  />

                  {/* Line stroke */}
                  <polyline
                    fill="none"
                    stroke="#005c55"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={chartPoints
                      .map((p, idx) => {
                        const x = 30 + (idx / (chartPoints.length - 1)) * 550;
                        const y = 180 - ((p.rate - minRate) / range) * 160;
                        return `${x},${y}`;
                      })
                      .join(' ')}
                  />

                  {/* Points */}
                  {chartPoints.map((p, idx) => {
                    const x = 30 + (idx / (chartPoints.length - 1)) * 550;
                    const y = 180 - ((p.rate - minRate) / range) * 160;
                    return (
                      <circle
                        key={idx}
                        cx={x}
                        cy={y}
                        r="4"
                        className="fill-primary stroke-white stroke-2 hover:r-6 transition-all"
                      >
                        <title>{`${formatDateTime(p.date)}: ${formatRate(p.rate)}`}</title>
                      </circle>
                    );
                  })}
                </svg>
              </div>
            </div>
          ) : chartPoints.length === 1 ? (
            <div className="mt-6 rounded-xl bg-surface-container-low p-6 text-center text-xs text-on-surface-variant">
              Se requiere más de un registro para trazar el gráfico de evolución. Cotización actual: <strong>{formatRate(chartPoints[0].rate)}</strong> ({formatDateTime(chartPoints[0].date)}).
            </div>
          ) : (
            <div className="mt-6 rounded-xl bg-surface-container-low p-6 text-center text-xs text-on-surface-variant">
              No hay cotizaciones históricas registradas en el periodo seleccionado.
            </div>
          )}

          {/* Historical Data Table */}
          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-container-low uppercase tracking-wider text-on-surface-variant font-semibold">
                <tr>
                  <th className="p-3">Fecha y Hora</th>
                  <th className="p-3 text-right">Cotización (Bs/USD)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container-high/30">
                {history.map((h, idx) => (
                  <tr key={idx} className="hover:bg-surface-container-low/40">
                    <td className="p-3 text-on-surface">
                      {formatDateTime(h.fetched_at)}
                    </td>
                    <td className="p-3 text-right font-bold text-primary">
                      {formatRate(h.rate)}
                    </td>
                  </tr>
                ))}
                {history.length === 0 && (
                  <tr>
                    <td colSpan={2} className="p-8 text-center text-on-surface-variant">
                      No hay registros en el historial de tipo de cambio.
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
