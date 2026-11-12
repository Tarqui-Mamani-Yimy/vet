import React, { useState } from 'react';
import { RequirePermission } from '../auth/RequirePermission';
import { useRole } from '../auth/RoleContext';
import {
  MEDICINE_CATALOG,
  MedicineCatalogItem,
  SERVICE_CATALOG,
  ServiceCatalogItem,
  VACCINE_CATALOG,
  VaccineCatalogItem,
} from '../data/adminData';

type CatalogTab = 'vaccines' | 'medicines' | 'services';
type CatalogForm = Record<string, string>;

interface CatalogosViewProps {
  onOpenNotice: (title: string, desc: string) => void;
}

const TAB_CONFIG: Record<CatalogTab, { title: string; icon: string; permission: 'catalog.vaccines.manage' | 'catalog.medicines.manage' | 'catalog.services.manage'; columns: string[]; fields: { key: string; label: string; type?: string }[] }> = {
  vaccines: { title: 'Vacunas y antiparasitarios', icon: 'vaccines', permission: 'catalog.vaccines.manage', columns: ['Nombre', 'Laboratorio', 'Especie destino', 'N.º de dosis', 'Intervalo'], fields: [{ key: 'name', label: 'Nombre' }, { key: 'laboratory', label: 'Laboratorio' }, { key: 'species', label: 'Especie destino' }, { key: 'doses', label: 'Número de dosis', type: 'number' }, { key: 'intervalDays', label: 'Intervalo en días', type: 'number' }] },
  medicines: { title: 'Medicamentos', icon: 'medication', permission: 'catalog.medicines.manage', columns: ['Principio activo', 'Presentación', 'Concentración', 'Dosis mínima', 'Dosis máxima'], fields: [{ key: 'activeIngredient', label: 'Principio activo' }, { key: 'presentation', label: 'Presentación' }, { key: 'concentration', label: 'Concentración' }, { key: 'minDose', label: 'Dosis mínima (mg/kg)', type: 'number' }, { key: 'maxDose', label: 'Dosis máxima (mg/kg)', type: 'number' }] },
  services: { title: 'Servicios', icon: 'medical_services', permission: 'catalog.services.manage', columns: ['Nombre', 'Descripción', 'Precio vigente'], fields: [{ key: 'name', label: 'Nombre' }, { key: 'description', label: 'Descripción' }, { key: 'price', label: 'Precio en Bs.', type: 'number' }] },
};

const emptyForm = (tab: CatalogTab): CatalogForm => Object.fromEntries(TAB_CONFIG[tab].fields.map((field) => [field.key, '']));

export const CatalogosView: React.FC<CatalogosViewProps> = ({ onOpenNotice }) => {
  const { can } = useRole();
  const [activeTab, setActiveTab] = useState<CatalogTab>('vaccines');
  const [vaccines, setVaccines] = useState(VACCINE_CATALOG);
  const [medicines, setMedicines] = useState(MEDICINE_CATALOG);
  const [services, setServices] = useState(SERVICE_CATALOG);
  const [form, setForm] = useState<CatalogForm>(emptyForm('vaccines'));
  const [editingId, setEditingId] = useState<number | null>(null);

  const selectTab = (tab: CatalogTab) => {
    setActiveTab(tab);
    setEditingId(null);
    setForm(emptyForm(tab));
  };

  const editRow = (id: number) => {
    const row = activeTab === 'vaccines' ? vaccines.find((item) => item.id === id)
      : activeTab === 'medicines' ? medicines.find((item) => item.id === id)
        : services.find((item) => item.id === id);
    if (row) {
      setForm(Object.fromEntries(Object.entries(row).filter(([key]) => key !== 'id').map(([key, value]) => [key, String(value)])));
      setEditingId(id);
    }
  };

  const saveRow = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!can(config.permission)) {
      return;
    }
    const id = editingId ?? Date.now();
    const numberValue = (key: string) => Number(form[key]);
    let label = '';
    if (activeTab === 'vaccines') {
      const item: VaccineCatalogItem = { id, name: form.name, laboratory: form.laboratory, species: form.species, doses: numberValue('doses'), intervalDays: numberValue('intervalDays') };
      setVaccines((current) => editingId === null ? [...current, item] : current.map((row) => row.id === id ? item : row));
      label = item.name;
    } else if (activeTab === 'medicines') {
      const item: MedicineCatalogItem = { id, activeIngredient: form.activeIngredient, presentation: form.presentation, concentration: form.concentration, minDose: numberValue('minDose'), maxDose: numberValue('maxDose') };
      setMedicines((current) => editingId === null ? [...current, item] : current.map((row) => row.id === id ? item : row));
      label = item.activeIngredient;
    } else {
      const item: ServiceCatalogItem = { id, name: form.name, description: form.description, price: numberValue('price') };
      setServices((current) => editingId === null ? [...current, item] : current.map((row) => row.id === id ? item : row));
      label = item.name;
    }
    onOpenNotice(editingId === null ? 'Elemento agregado' : 'Cambios guardados', `${label} quedó actualizado en el catálogo de ${TAB_CONFIG[activeTab].title.toLowerCase()}.`);
    setForm(emptyForm(activeTab));
    setEditingId(null);
  };

  const rows = activeTab === 'vaccines'
    ? vaccines.map((item) => ({ id: item.id, cells: [item.name, item.laboratory, item.species, String(item.doses), `${item.intervalDays} días`] }))
    : activeTab === 'medicines'
      ? medicines.map((item) => ({ id: item.id, cells: [item.activeIngredient, item.presentation, item.concentration, `${item.minDose} mg/kg`, `${item.maxDose} mg/kg`] }))
      : services.map((item) => ({ id: item.id, cells: [item.name, item.description, `Bs. ${item.price.toFixed(2)}`] }));
  const config = TAB_CONFIG[activeTab];
  const inputClass = 'w-full rounded-lg bg-surface-container-low px-3 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary';

  return (
    <div className="flex w-full flex-col pb-space-2xl">
      <div className="mb-space-lg">
        <div className="mb-space-2xs flex items-center gap-space-xs text-secondary"><span className="material-symbols-outlined text-[18px]">inventory_2</span><span className="font-label-md text-label-md font-bold uppercase tracking-wider">Administración de catálogos</span></div>
        <h1 className="font-display-lg text-display-lg text-on-surface">Catálogos clínicos</h1>
        <p className="font-body-md text-body-md text-on-surface-variant">Vacunas, medicamentos y tarifas vigentes de la clínica</p>
      </div>

      <div className="mb-space-md flex flex-wrap gap-2 rounded-xl bg-surface-container-low p-1.5">
        {(Object.keys(TAB_CONFIG) as CatalogTab[]).map((tab) => (
          <button key={tab} onClick={() => selectTab(tab)} className={`flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${activeTab === tab ? 'bg-surface-container-lowest text-primary shadow-xs' : 'text-on-surface-variant hover:bg-surface-container-high'}`}>
            <span className="material-symbols-outlined text-[18px]">{TAB_CONFIG[tab].icon}</span>{TAB_CONFIG[tab].title}
          </button>
        ))}
      </div>

      <form onSubmit={saveRow} className="mb-space-md rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-space-md shadow-xs">
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div><h2 className="font-headline-md text-headline-md text-on-surface">{editingId === null ? `Agregar a ${config.title.toLowerCase()}` : 'Editar elemento'}</h2><p className="mt-1 text-xs text-on-surface-variant">Los cambios se reflejan localmente en esta demostración.</p></div>
          {editingId !== null && <button type="button" onClick={() => { setEditingId(null); setForm(emptyForm(activeTab)); }} className="text-xs font-semibold text-primary">Cancelar edición</button>}
        </div>
        <div className={`grid grid-cols-1 gap-space-sm ${activeTab === 'services' ? 'md:grid-cols-3' : 'md:grid-cols-2 xl:grid-cols-5'}`}>
          {config.fields.map((field) => <label key={field.key} className="space-y-1 text-xs font-semibold text-on-surface-variant">{field.label}<input required min={field.type === 'number' ? 0 : undefined} step={field.key.includes('Dose') || field.key.includes('price') ? 'any' : '1'} type={field.type ?? 'text'} value={form[field.key] ?? ''} onChange={(event) => setForm((current) => ({ ...current, [field.key]: event.target.value }))} className={inputClass} /></label>)}
        </div>
        <div className="mt-4 flex justify-end"><RequirePermission permission={config.permission}><button type="submit" className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary hover:bg-primary-container"><span className="material-symbols-outlined text-[18px]">save</span>{editingId === null ? 'Agregar elemento' : 'Guardar cambios'}</button></RequirePermission></div>
      </form>

      <div className="overflow-hidden rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest shadow-xs">
        <div className="flex items-center gap-2 border-b border-surface-container-high/60 px-space-md py-4"><span className="material-symbols-outlined text-primary">{config.icon}</span><h2 className="font-headline-md text-headline-md text-on-surface">{config.title}</h2></div>
        <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-surface-container-low text-xs font-semibold uppercase text-on-surface-variant"><tr>{config.columns.map((column) => <th key={column} className="p-4">{column}</th>)}<th className="p-4 text-right">Acción</th></tr></thead><tbody className="divide-y divide-surface-container-high/30">{rows.map((row) => <tr key={row.id} className="hover:bg-surface-container-low/50">{row.cells.map((cell, index) => <td key={`${row.id}-${index}`} className={`p-4 ${index === 0 ? 'font-bold text-on-surface' : 'text-xs text-on-surface-variant'} ${activeTab === 'services' && index === 2 ? 'font-bold text-primary' : ''}`}>{cell}</td>)}<td className="p-4 text-right"><RequirePermission permission={config.permission}><button onClick={() => editRow(row.id)} className="inline-flex items-center gap-1.5 rounded-lg bg-surface-container px-3 py-1.5 text-xs font-semibold text-primary hover:bg-surface-container-high"><span className="material-symbols-outlined text-[16px]">edit</span>Editar</button></RequirePermission></td></tr>)}</tbody></table></div>
      </div>
    </div>
  );
};
