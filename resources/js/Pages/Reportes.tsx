import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { SecurityLayout } from '../Components/SecurityLayout';
import { Option, PageProps, ReportData, ReportFilters, ReportType } from '../types';
import { formatMoney } from '../utils/formatters';

interface ReportesProps extends PageProps {
  type?: ReportType;
  filters?: ReportFilters;
  vets?: { id: number; name: string }[];
  species?: Option[];
  services?: { id: number; name: string }[];
  productTypes?: Option[];
  report?: ReportData;
  message?: string | null;
  errors?: Record<string, string>;
}

const inputClass =
  'mt-1 w-full rounded-lg bg-surface-container-low px-3 py-2 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary border border-surface-container-high/60';

function isNumericCol(colKey: string): boolean {
  return /amount|total|price|cost|ingreso|subtotal|saldo|revenue|tarifa|importe|dosis|count|cantidad|cant|qty|numero/i.test(
    colKey
  );
}

function formatTableCell(value: string | number | null | undefined, colKey: string) {
  if (value === null || value === undefined || value === '') {
    return <span className="text-outline">—</span>;
  }

  // Status badges
  if (/status|estado/i.test(colKey) && typeof value === 'string') {
    const isSuccess = /pagad|cerrad|complet/i.test(value);
    const isWarning = /parcial|pendient/i.test(value);
    const isError = /vencid|cancelad|mora/i.test(value);

    return (
      <span
        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
          isSuccess
            ? 'bg-secondary-container text-on-secondary-container'
            : isWarning
            ? 'bg-amber-100 text-amber-900'
            : isError
            ? 'bg-error-container text-on-error-container'
            : 'bg-surface-container text-on-surface'
        }`}
      >
        {value}
      </span>
    );
  }

  // Money formatting
  if (/amount|total|price|cost|ingreso|subtotal|saldo|revenue|tarifa|importe/i.test(colKey)) {
    return <span className="font-semibold text-on-surface">{formatMoney(value)}</span>;
  }

  if (typeof value === 'number') {
    return <span className="font-semibold">{value.toLocaleString('es-BO')}</span>;
  }

  return <span>{String(value)}</span>;
}

export default function Reportes({
  type = 'atenciones',
  filters = {},
  vets = [],
  species = [],
  services = [],
  productTypes = [],
  report = { columns: [], rows: [], totals: [] },
  message = null,
  errors = {},
}: ReportesProps) {
  const currentType: ReportType = type || 'atenciones';

  // Filter state
  const [fromDate, setFromDate] = useState(filters.from || '');
  const [toDate, setToDate] = useState(filters.to || '');
  const [selectedVet, setSelectedVet] = useState(
    filters.vet_id !== undefined && filters.vet_id !== null ? String(filters.vet_id) : ''
  );
  const [selectedSpecies, setSelectedSpecies] = useState(filters.species || '');
  const [selectedService, setSelectedService] = useState(
    filters.service_id !== undefined && filters.service_id !== null ? String(filters.service_id) : ''
  );
  const [selectedProductType, setSelectedProductType] = useState(filters.product_type || '');

  const tabs: { id: ReportType; label: string; icon: string; code: string }[] = [
    { id: 'atenciones', label: 'Atenciones Médicas', icon: 'clinical_notes', code: 'RU-ADM-07' },
    { id: 'servicios', label: 'Servicios Prestados', icon: 'medical_services', code: 'UC-21' },
    { id: 'vacunacion', label: 'Vacunación y Biológicos', icon: 'vaccines', code: 'RU-ADM-08' },
  ];

  const handleTabChange = (newType: ReportType) => {
    router.get(
      '/reportes',
      {
        type: newType,
        from: fromDate || undefined,
        to: toDate || undefined,
      },
      { preserveState: false }
    );
  };

  const handleFilter = (e: React.FormEvent) => {
    e.preventDefault();
    const params: Record<string, string> = { type: currentType };
    if (fromDate) params.from = fromDate;
    if (toDate) params.to = toDate;

    if (currentType === 'atenciones' || currentType === 'servicios') {
      if (selectedVet) params.vet_id = selectedVet;
      if (selectedService) params.service_id = selectedService;
    }

    if (currentType === 'atenciones' || currentType === 'vacunacion') {
      if (selectedSpecies) params.species = selectedSpecies;
    }

    if (currentType === 'vacunacion') {
      if (selectedProductType) params.product_type = selectedProductType;
    }

    router.get('/reportes', params, { preserveState: true, preserveScroll: true });
  };

  const handleReset = () => {
    setFromDate('');
    setToDate('');
    setSelectedVet('');
    setSelectedSpecies('');
    setSelectedService('');
    setSelectedProductType('');
    router.get('/reportes', { type: currentType }, { preserveState: true, preserveScroll: true });
  };

  // Build direct export URLs (S4 / RU-ADM-11)
  const buildExportUrl = (format: 'pdf' | 'xlsx') => {
    const params = new URLSearchParams();
    params.set('type', currentType);
    params.set('format', format);
    if (fromDate) params.set('from', fromDate);
    if (toDate) params.set('to', toDate);

    if (currentType === 'atenciones' || currentType === 'servicios') {
      if (selectedVet) params.set('vet_id', String(selectedVet));
      if (selectedService) params.set('service_id', String(selectedService));
    }

    if (currentType === 'atenciones' || currentType === 'vacunacion') {
      if (selectedSpecies) params.set('species', selectedSpecies);
    }

    if (currentType === 'vacunacion') {
      if (selectedProductType) params.set('product_type', selectedProductType);
    }

    return `/reportes/exportar?${params.toString()}`;
  };

  const columns = report.columns || [];
  const rows = report.rows || [];
  const totals = report.totals || [];
  const groups = report.groups || [];

  return (
    <SecurityLayout currentView="reportes">
      <Head title="Reportes Clínicos y de Gestión - VetCare OS" />

      <div className="flex flex-col gap-space-lg pb-space-2xl">
        {/* Header with Title and Export Actions (S4) */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-label-md text-label-md font-bold uppercase tracking-wider text-secondary">
                Auditoría y Gestión Clínica
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-secondary" />
              <span className="text-xs text-on-surface-variant font-medium">UC-21 / RU-ADM-07..11</span>
            </div>
            <h1 className="mt-1 font-display-lg text-display-lg text-on-surface">
              Reportes e Indicadores
            </h1>
            <p className="mt-1 text-sm text-on-surface-variant">
              Consultas consolidadas, trazabilidad de atenciones, servicios facturados y control de inmunizaciones.
            </p>
          </div>

          {/* Plain <a href> download links for PDF and Excel (S4, A6) */}
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={buildExportUrl('pdf')}
              download
              className="inline-flex items-center gap-1.5 rounded-xl border border-surface-container-high bg-surface-container-lowest px-4 py-2 text-sm font-semibold text-on-surface shadow-xs hover:bg-surface-container transition-colors"
              title="Descargar reporte en formato PDF (A4 apaisado con membrete oficial)"
            >
              <span className="material-symbols-outlined text-[20px] text-error">picture_as_pdf</span>
              <span>Exportar PDF</span>
            </a>
            <a
              href={buildExportUrl('xlsx')}
              download
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-on-primary shadow-xs hover:bg-primary-container transition-colors"
              title="Descargar tabla en formato Excel (.xlsx)"
            >
              <span className="material-symbols-outlined text-[20px]">table_view</span>
              <span>Exportar Excel</span>
            </a>
          </div>
        </div>

        {/* Report Type Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-surface-container-high/60 pb-2">
          {tabs.map((tab) => {
            const isActive = currentType === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabChange(tab.id)}
                className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-primary text-on-primary shadow-xs'
                    : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">{tab.icon}</span>
                <span>{tab.label}</span>
                <span
                  className={`ml-1 text-[11px] font-normal ${
                    isActive ? 'text-on-primary/80' : 'text-outline'
                  }`}
                >
                  ({tab.code})
                </span>
              </button>
            );
          })}
        </div>

        {/* Context-sensitive Filter Form (S1, S2, S3) */}
        <div className="rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-5 shadow-xs">
          <form onSubmit={handleFilter}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {/* Date from */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-outline">
                  Desde
                </label>
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className={inputClass}
                />
              </div>

              {/* Date to */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-outline">
                  Hasta
                </label>
                <input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className={`${inputClass} ${errors?.to ? 'border-error ring-1 ring-error' : ''}`}
                />
                {errors?.to && <p className="mt-1 text-xs font-bold text-error">{errors.to}</p>}
              </div>

              {/* Veterinario filter (for atenciones and servicios) */}
              {(currentType === 'atenciones' || currentType === 'servicios') && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-outline">
                    Veterinario
                  </label>
                  <select
                    value={selectedVet}
                    onChange={(e) => setSelectedVet(e.target.value)}
                    className={inputClass}
                  >
                    <option value="">Todos los veterinarios</option>
                    {vets.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Especie filter (for atenciones and vacunacion) */}
              {(currentType === 'atenciones' || currentType === 'vacunacion') && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-outline">
                    Especie
                  </label>
                  <select
                    value={selectedSpecies}
                    onChange={(e) => setSelectedSpecies(e.target.value)}
                    className={inputClass}
                  >
                    <option value="">Todas las especies</option>
                    {species.map((sp) => (
                      <option key={sp.value} value={sp.value}>
                        {sp.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Servicio filter (for atenciones and servicios) */}
              {(currentType === 'atenciones' || currentType === 'servicios') && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-outline">
                    Servicio
                  </label>
                  <select
                    value={selectedService}
                    onChange={(e) => setSelectedService(e.target.value)}
                    className={inputClass}
                  >
                    <option value="">Todos los servicios</option>
                    {services.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Tipo de biológico (for vacunacion) */}
              {currentType === 'vacunacion' && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-outline">
                    Tipo de biológico
                  </label>
                  <select
                    value={selectedProductType}
                    onChange={(e) => setSelectedProductType(e.target.value)}
                    className={inputClass}
                  >
                    <option value="">Todos los tipos</option>
                    {productTypes.map((pt) => (
                      <option key={pt.value} value={pt.value}>
                        {pt.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Filter actions */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-surface-container-high/40 pt-4">
              <span className="text-xs text-on-surface-variant">
                Máximo 366 días por consulta.
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleReset}
                  className="rounded-xl px-4 py-2 text-xs font-semibold text-on-surface-variant hover:bg-surface-container transition-colors"
                >
                  Limpiar filtros
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-on-primary hover:bg-primary-container transition-colors shadow-xs"
                >
                  <span className="material-symbols-outlined text-[18px]">filter_alt</span>
                  <span>Aplicar filtros</span>
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Date Range Error Alert (if returned by backend validator) */}
        {errors?.to && (
          <div className="flex items-center gap-3 rounded-2xl bg-error-container p-4 text-on-error-container">
            <span className="material-symbols-outlined text-[24px]">error</span>
            <div>
              <p className="font-semibold text-sm">Rango de fechas no permitido</p>
              <p className="text-xs">{errors.to}</p>
            </div>
          </div>
        )}

        {/* Totals Summary Cards (S1, S2, S3) */}
        {totals.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {totals.map((t, idx) => (
              <div
                key={idx}
                className="flex flex-col justify-between rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-4 shadow-xs"
              >
                <span className="text-xs font-semibold uppercase tracking-wider text-outline">
                  {t.label}
                </span>
                <span className="mt-2 font-display-md text-display-md font-bold text-on-surface">
                  {typeof t.value === 'number'
                    ? /total|monto|ingreso|recaud/i.test(t.label)
                      ? formatMoney(t.value)
                      : t.value.toLocaleString('es-BO')
                    : t.value}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Grouped Breakdown (S3: doses applied by vaccine and species) */}
        {groups.length > 0 && (
          <div className="rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-5 shadow-xs">
            <div className="flex items-center gap-2 mb-4">
              <span className="material-symbols-outlined text-[20px] text-secondary">pie_chart</span>
              <h2 className="font-headline-sm text-headline-sm font-bold text-on-surface">
                Consolidado por Vacuna y Especie
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {groups.map((group, gIdx) => (
                <div
                  key={gIdx}
                  className="rounded-xl border border-surface-container-high/60 bg-surface-container-low/40 p-4"
                >
                  <h3 className="font-title-md text-title-md font-bold text-on-surface border-b border-surface-container-high/40 pb-2 mb-2">
                    {group.label}
                  </h3>
                  <div className="divide-y divide-surface-container-high/30">
                    {group.rows.map((r, rIdx) => (
                      <div key={rIdx} className="flex items-center justify-between py-1.5 text-xs">
                        <span className="text-on-surface-variant font-medium">{r.label}</span>
                        <span className="font-bold text-on-surface rounded-md bg-surface-container-lowest px-2 py-0.5 shadow-2xs">
                          {r.count} dosis
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Generic Report Data Table (S1..S3, S7) */}
        <div className="overflow-hidden rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest shadow-xs">
          {rows.length === 0 ? (
            /* Empty State (S7 / UC-21 E1: "No existen registros en el rango seleccionado") */
            <div className="flex flex-col items-center justify-center p-12 text-center">
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-container-high text-on-surface-variant">
                <span className="material-symbols-outlined text-[32px]">content_paste_off</span>
              </div>
              <h3 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
                {message || 'No existen registros en el rango seleccionado'}
              </h3>
              <p className="mt-1 text-xs text-on-surface-variant max-w-md">
                Verifique que el rango de fechas sea correcto y que los filtros seleccionados contengan
                operaciones registradas en el periodo.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-surface-container-high/60 bg-surface-container-low text-xs font-semibold uppercase text-on-surface-variant">
                  <tr>
                    {columns.map((col) => (
                      <th
                        key={col.key}
                        className={`px-4 py-3 tracking-wider ${
                          isNumericCol(col.key) ? 'text-right' : 'text-left'
                        }`}
                      >
                        {col.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container-high/30">
                  {rows.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-surface-container-low/40 transition-colors">
                      {columns.map((col) => (
                        <td
                          key={col.key}
                          className={`px-4 py-3 text-xs ${
                            isNumericCol(col.key) ? 'text-right font-mono' : 'text-left'
                          }`}
                        >
                          {formatTableCell(row[col.key], col.key)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </SecurityLayout>
  );
}
