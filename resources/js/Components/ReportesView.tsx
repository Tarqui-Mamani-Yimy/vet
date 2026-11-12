import React, { useMemo, useState } from 'react';
import { RequirePermission } from '../auth/RequirePermission';
import { useRole } from '../auth/RoleContext';
import { ATTENTION_REPORT, STAFF_ACCOUNTS, VACCINE_REPORT } from '../data/adminData';

interface ReportesViewProps {
  onOpenNotice: (title: string, desc: string) => void;
}

type ReportTab = 'attentions' | 'vaccines';

export const ReportesView: React.FC<ReportesViewProps> = ({ onOpenNotice }) => {
  const { can } = useRole();
  const [activeTab, setActiveTab] = useState<ReportTab>('attentions');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [veterinarian, setVeterinarian] = useState('Todos');
  const [service, setService] = useState('Todos');
  const [species, setSpecies] = useState('Todas');

  const attentions = useMemo(() => ATTENTION_REPORT.filter((item) => {
    return (!startDate || item.date >= startDate)
      && (!endDate || item.date <= endDate)
      && (veterinarian === 'Todos' || item.veterinarian === veterinarian)
      && (service === 'Todos' || item.service === service);
  }), [startDate, endDate, veterinarian, service]);

  const vaccines = useMemo(() => VACCINE_REPORT.filter((item) => {
    return (!startDate || item.date >= startDate)
      && (!endDate || item.date <= endDate)
      && (species === 'Todas' || item.species === species);
  }), [startDate, endDate, species]);

  const attentionTotal = attentions.reduce((total, item) => total + item.amount, 0);
  const vaccineTotal = vaccines.reduce((total, item) => total + item.doses, 0);
  const serviceCounts = attentions.reduce<Record<string, number>>((counts, item) => {
    counts[item.service] = (counts[item.service] ?? 0) + 1;
    return counts;
  }, {});
  const maximumCount = Math.max(1, ...Object.values(serviceCounts));
  const veterinarians = STAFF_ACCOUNTS.filter((account) => account.role === 'veterinario');

  const exportReport = (format: 'PDF' | 'Excel') => onOpenNotice(`Exportación ${format}`, `La exportación del reporte de ${activeTab === 'attentions' ? 'atenciones' : 'vacunas aplicadas'} se simula en esta demostración.`);

  const inputClass = 'rounded-lg border-0 bg-surface-container-low px-3 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary';

  return (
    <div className="flex w-full flex-col pb-space-2xl">
      <div className="mb-space-lg flex flex-col justify-between gap-space-md sm:flex-row sm:items-end">
        <div>
          <div className="mb-space-2xs flex items-center gap-space-xs text-secondary"><span className="material-symbols-outlined text-[18px]">monitoring</span><span className="font-label-md text-label-md font-bold uppercase tracking-wider">Indicadores clínicos</span></div>
          <h1 className="font-display-lg text-display-lg text-on-surface">Reportes</h1>
          <p className="font-body-md text-body-md text-on-surface-variant">Atenciones y vacunas aplicadas con datos de demostración</p>
        </div>
        <div className="flex gap-2">
          <RequirePermission permission="reports.export"><button onClick={() => { if (can('reports.export')) { exportReport('PDF'); } }} className="flex items-center gap-2 rounded-lg bg-surface-container px-3.5 py-2.5 text-sm font-semibold text-primary hover:bg-surface-container-high"><span className="material-symbols-outlined text-[18px]">picture_as_pdf</span>Exportar PDF</button></RequirePermission>
          <RequirePermission permission="reports.export"><button onClick={() => { if (can('reports.export')) { exportReport('Excel'); } }} className="flex items-center gap-2 rounded-lg bg-primary px-3.5 py-2.5 text-sm font-semibold text-on-primary hover:bg-primary-container"><span className="material-symbols-outlined text-[18px]">table_view</span>Exportar Excel</button></RequirePermission>
        </div>
      </div>

      <div className="mb-space-md flex flex-wrap gap-2 rounded-xl bg-surface-container-low p-1.5">
        <button onClick={() => setActiveTab('attentions')} className={`flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold ${activeTab === 'attentions' ? 'bg-surface-container-lowest text-primary shadow-xs' : 'text-on-surface-variant hover:bg-surface-container-high'}`}><span className="material-symbols-outlined text-[18px]">clinical_notes</span>Atenciones (RU-ADM-07)</button>
        <button onClick={() => setActiveTab('vaccines')} className={`flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold ${activeTab === 'vaccines' ? 'bg-surface-container-lowest text-primary shadow-xs' : 'text-on-surface-variant hover:bg-surface-container-high'}`}><span className="material-symbols-outlined text-[18px]">vaccines</span>Vacunación (RU-ADM-08)</button>
      </div>

      <div className="mb-space-md grid grid-cols-1 gap-space-sm rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-space-md shadow-xs sm:grid-cols-2 lg:grid-cols-4">
        <label className="space-y-1 text-xs font-semibold text-on-surface-variant">Desde<input aria-label="Fecha desde" type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} className={`block w-full ${inputClass}`} /></label>
        <label className="space-y-1 text-xs font-semibold text-on-surface-variant">Hasta<input aria-label="Fecha hasta" type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} className={`block w-full ${inputClass}`} /></label>
        {activeTab === 'attentions' ? <>
          <label className="space-y-1 text-xs font-semibold text-on-surface-variant">Veterinario<select value={veterinarian} onChange={(event) => setVeterinarian(event.target.value)} className={`block w-full ${inputClass}`}><option>Todos</option>{veterinarians.map((account) => <option key={account.id}>{account.name}</option>)}</select></label>
          <label className="space-y-1 text-xs font-semibold text-on-surface-variant">Servicio<select value={service} onChange={(event) => setService(event.target.value)} className={`block w-full ${inputClass}`}><option>Todos</option>{[...new Set(ATTENTION_REPORT.map((item) => item.service))].map((item) => <option key={item}>{item}</option>)}</select></label>
        </> : <label className="space-y-1 text-xs font-semibold text-on-surface-variant">Especie<select value={species} onChange={(event) => setSpecies(event.target.value)} className={`block w-full ${inputClass}`}><option>Todas</option>{[...new Set(VACCINE_REPORT.map((item) => item.species))].map((item) => <option key={item}>{item}</option>)}</select></label>}
      </div>

      {activeTab === 'attentions' ? <>
        <div className="mb-space-md grid grid-cols-1 gap-space-md sm:grid-cols-2">
          <div className="flex items-center justify-between rounded-xl border border-surface-container-high/60 bg-surface-container-lowest p-space-md shadow-xs"><div><p className="text-xs font-semibold uppercase text-outline">Atenciones encontradas</p><p className="mt-1 text-2xl font-bold text-on-surface">{attentions.length}</p></div><span className="material-symbols-outlined rounded-xl bg-primary-fixed p-3 text-primary">clinical_notes</span></div>
          <div className="flex items-center justify-between rounded-xl border border-surface-container-high/60 bg-surface-container-lowest p-space-md shadow-xs"><div><p className="text-xs font-semibold uppercase text-outline">Total de servicios</p><p className="mt-1 text-2xl font-bold text-on-surface">Bs. {attentionTotal.toFixed(2)}</p></div><span className="material-symbols-outlined rounded-xl bg-secondary-container p-3 text-on-secondary-container">payments</span></div>
        </div>
        <div className="mb-space-md rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-space-md shadow-xs">
          <h2 className="mb-4 font-headline-md text-headline-md text-on-surface">Atenciones por servicio</h2>
          <div className="space-y-3">{Object.entries(serviceCounts).length ? Object.entries(serviceCounts).map(([label, count]) => <div key={label} className="grid grid-cols-[120px_1fr_32px] items-center gap-3 text-xs"><span className="truncate font-medium text-on-surface-variant">{label}</span><div className="h-3 overflow-hidden rounded-full bg-surface-container"><div className="h-full rounded-full bg-primary" style={{ width: `${(count / maximumCount) * 100}%` }} /></div><span className="text-right font-bold text-on-surface">{count}</span></div>) : <p className="text-sm text-on-surface-variant">No hay atenciones para estos filtros.</p>}</div>
        </div>
        <div className="overflow-hidden rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest shadow-xs"><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-surface-container-low text-xs font-semibold uppercase text-on-surface-variant"><tr><th className="p-4">Fecha</th><th className="p-4">Paciente y tutor</th><th className="p-4">Veterinario</th><th className="p-4">Servicio</th><th className="p-4 text-right">Importe</th></tr></thead><tbody className="divide-y divide-surface-container-high/30">{attentions.map((item) => <tr key={item.id} className="hover:bg-surface-container-low/50"><td className="p-4 text-xs text-on-surface-variant">{item.date}</td><td className="p-4"><div className="font-bold text-on-surface">{item.patient}</div><div className="text-xs text-on-surface-variant">{item.owner}</div></td><td className="p-4 text-xs text-on-surface-variant">{item.veterinarian}</td><td className="p-4 text-on-surface">{item.service}</td><td className="p-4 text-right font-bold text-on-surface">Bs. {item.amount.toFixed(2)}</td></tr>)}</tbody><tfoot className="bg-surface-container-low"><tr><td colSpan={4} className="p-4 text-right font-bold text-on-surface">Total</td><td className="p-4 text-right font-bold text-primary">Bs. {attentionTotal.toFixed(2)}</td></tr></tfoot></table></div></div>
      </> : <>
        <div className="mb-space-md grid grid-cols-1 gap-space-md sm:grid-cols-2">
          <div className="flex items-center justify-between rounded-xl border border-surface-container-high/60 bg-surface-container-lowest p-space-md shadow-xs"><div><p className="text-xs font-semibold uppercase text-outline">Dosis aplicadas</p><p className="mt-1 text-2xl font-bold text-on-surface">{vaccineTotal}</p></div><span className="material-symbols-outlined rounded-xl bg-primary-fixed p-3 text-primary">vaccines</span></div>
          <div className="flex items-center justify-between rounded-xl border border-surface-container-high/60 bg-surface-container-lowest p-space-md shadow-xs"><div><p className="text-xs font-semibold uppercase text-outline">Registros encontrados</p><p className="mt-1 text-2xl font-bold text-on-surface">{vaccines.length}</p></div><span className="material-symbols-outlined rounded-xl bg-secondary-container p-3 text-on-secondary-container">pets</span></div>
        </div>
        <div className="mb-space-md rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-space-md shadow-xs"><h2 className="mb-4 font-headline-md text-headline-md text-on-surface">Dosis aplicadas por vacuna y especie</h2><div className="space-y-3">{vaccines.length ? vaccines.map((item) => <div key={item.id} className="grid grid-cols-[minmax(100px,1fr)_2fr_36px] items-center gap-3 text-xs"><span className="truncate font-medium text-on-surface-variant">{item.species}: {item.vaccine}</span><div className="h-3 overflow-hidden rounded-full bg-surface-container"><div className="h-full rounded-full bg-secondary" style={{ width: `${(item.doses / Math.max(1, ...vaccines.map((dose) => dose.doses))) * 100}%` }} /></div><span className="text-right font-bold text-on-surface">{item.doses}</span></div>) : <p className="text-sm text-on-surface-variant">No hay dosis aplicadas para estos filtros.</p>}</div></div>
        <div className="overflow-hidden rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest shadow-xs"><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-surface-container-low text-xs font-semibold uppercase text-on-surface-variant"><tr><th className="p-4">Fecha</th><th className="p-4">Vacuna / antiparasitario</th><th className="p-4">Especie</th><th className="p-4 text-right">Dosis aplicadas</th></tr></thead><tbody className="divide-y divide-surface-container-high/30">{vaccines.map((item) => <tr key={item.id} className="hover:bg-surface-container-low/50"><td className="p-4 text-xs text-on-surface-variant">{item.date}</td><td className="p-4 font-bold text-on-surface">{item.vaccine}</td><td className="p-4 text-on-surface-variant">{item.species}</td><td className="p-4 text-right font-bold text-on-surface">{item.doses}</td></tr>)}</tbody></table></div></div>
      </>}
    </div>
  );
};
