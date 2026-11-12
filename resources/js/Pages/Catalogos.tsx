import React, { useState } from 'react';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { SecurityLayout } from '../Components/SecurityLayout';
import { Medication, Option, PageProps } from '../types';

interface CatalogosProps extends PageProps {
  medications?: Medication[];
  concentrationUnits?: Option[];
}

const defaultConcentrationUnits: Option[] = [
  { value: 'mg_ml', label: 'mg/ml' },
  { value: 'mg_unidad', label: 'mg/unidad' },
];

const inputClass =
  'mt-1.5 w-full rounded-lg bg-surface-container-low px-3 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary';

export default function Catalogos({
  medications = [],
  concentrationUnits = defaultConcentrationUnits,
}: CatalogosProps) {
  const { auth } = usePage<PageProps>().props;
  const isAdmin = auth.user?.role === 'administrador';

  const [activeTab, setActiveTab] = useState<'medicamentos' | 'vacunas' | 'servicios'>(
    'medicamentos'
  );
  const [modalMedication, setModalMedication] = useState<Medication | null | 'new'>(null);

  const safeUnits = concentrationUnits.length > 0 ? concentrationUnits : defaultConcentrationUnits;

  const handleToggleActive = (medication: Medication) => {
    router.post(
      `/catalogos/medicamentos/${medication.id}/estado`,
      { is_active: !medication.is_active },
      { preserveScroll: true }
    );
  };

  return (
    <SecurityLayout currentView="catalogos">
      <Head title="Catálogos - VetCare OS" />

      <div className="flex flex-col gap-space-lg">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-label-md text-label-md font-bold uppercase tracking-wider text-secondary">
              Administración de Catálogos
            </p>
            <h1 className="mt-1 font-display-lg text-display-lg text-on-surface">Catálogos</h1>
            <p className="mt-2 text-sm text-on-surface-variant">
              Gestión centralizada de medicamentos, biológicos y tarifas de servicios.
            </p>
          </div>

          {activeTab === 'medicamentos' && isAdmin && (
            <button
              type="button"
              onClick={() => setModalMedication('new')}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-on-primary shadow-xs transition-colors hover:bg-primary/90"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              <span>Nuevo medicamento</span>
            </button>
          )}
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-2 border-b border-surface-container-high/60 pb-1">
          <button
            type="button"
            onClick={() => setActiveTab('medicamentos')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-all ${
              activeTab === 'medicamentos'
                ? 'bg-primary-container text-on-primary shadow-xs'
                : 'bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">medication</span>
            <span>Medicamentos</span>
            <span className="rounded-full bg-surface-container-high/80 px-2 py-0.5 text-xs">
              {medications.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('vacunas')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-all ${
              activeTab === 'vacunas'
                ? 'bg-primary-container text-on-primary shadow-xs'
                : 'bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">vaccines</span>
            <span>Vacunas y Biológicos</span>
            <span className="text-[10px] opacity-75">(Fase 5)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('servicios')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-all ${
              activeTab === 'servicios'
                ? 'bg-primary-container text-on-primary shadow-xs'
                : 'bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">receipt_long</span>
            <span>Servicios y Tarifas</span>
            <span className="text-[10px] opacity-75">(Caja)</span>
          </button>
        </nav>

        {/* TAB 1: MEDICAMENTOS */}
        {activeTab === 'medicamentos' && (
          <section className="overflow-hidden rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-surface-container-low text-xs font-semibold uppercase text-on-surface-variant">
                  <tr>
                    <th className="p-4">Principio Activo</th>
                    <th className="p-4">Nombre Comercial</th>
                    <th className="p-4">Presentación</th>
                    <th className="p-4">Concentración</th>
                    <th className="p-4">Dosis Rango (mg/kg)</th>
                    <th className="p-4">Estado</th>
                    {isAdmin && <th className="p-4 text-right">Acciones</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container-high/30">
                  {medications.map((med) => (
                    <tr
                      key={med.id}
                      className={`hover:bg-surface-container-low/40 transition-colors ${
                        !med.is_active ? 'opacity-60' : ''
                      }`}
                    >
                      <td className="p-4 font-bold text-on-surface">
                        {med.active_ingredient}
                      </td>
                      <td className="p-4 text-on-surface-variant">
                        {med.commercial_name || '—'}
                      </td>
                      <td className="p-4 text-on-surface-variant">{med.presentation}</td>
                      <td className="p-4 font-medium text-on-surface">
                        {med.concentration}{' '}
                        <span className="text-xs text-on-surface-variant">
                          {med.concentration_unit_label || med.concentration_unit}
                        </span>
                      </td>
                      <td className="p-4 font-semibold text-primary">
                        {med.dose_min_mg_kg} – {med.dose_max_mg_kg} mg/kg
                      </td>
                      <td className="p-4">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            med.is_active
                              ? 'bg-secondary-container text-on-secondary-container'
                              : 'bg-surface-container-high text-on-surface-variant'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              med.is_active ? 'bg-secondary' : 'bg-outline'
                            }`}
                          />
                          <span>{med.is_active ? 'Activo' : 'Inactivo'}</span>
                        </span>
                      </td>
                      {isAdmin && (
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setModalMedication(med)}
                              className="rounded-lg bg-surface-container px-2.5 py-1.5 text-xs font-semibold text-primary hover:bg-surface-container-high transition-colors"
                            >
                              Editar
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleActive(med)}
                              className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                                med.is_active
                                  ? 'bg-surface-container text-on-surface-variant hover:text-error'
                                  : 'bg-secondary-container text-on-secondary-container hover:bg-secondary-container/80'
                              }`}
                            >
                              {med.is_active ? 'Desactivar' : 'Activar'}
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                  {medications.length === 0 && (
                    <tr>
                      <td
                        colSpan={isAdmin ? 7 : 6}
                        className="p-12 text-center text-sm text-on-surface-variant"
                      >
                        No hay medicamentos registrados en el catálogo.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* TAB 2: VACUNAS (Placeholder) */}
        {activeTab === 'vacunas' && (
          <section className="rounded-2xl border border-dashed border-surface-container-high bg-surface-container-lowest p-12 text-center shadow-xs">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-container text-on-surface-variant">
              <span className="material-symbols-outlined text-[32px]">vaccines</span>
            </div>
            <h3 className="mt-4 text-base font-bold text-on-surface">
              Catálogo de Vacunas y Biológicos
            </h3>
            <p className="mt-1 text-sm text-on-surface-variant">
              La gestión de biológicos, esquemas de dosis e intervalos se habilitará en la Fase 5.
            </p>
          </section>
        )}

        {/* TAB 3: SERVICIOS (Placeholder) */}
        {activeTab === 'servicios' && (
          <section className="rounded-2xl border border-dashed border-surface-container-high bg-surface-container-lowest p-12 text-center shadow-xs">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-container text-on-surface-variant">
              <span className="material-symbols-outlined text-[32px]">receipt_long</span>
            </div>
            <h3 className="mt-4 text-base font-bold text-on-surface">
              Catálogo de Servicios y Tarifas
            </h3>
            <p className="mt-1 text-sm text-on-surface-variant">
              La configuración de prestaciones médicas y aranceles vigentes se habilitará en el módulo de Caja.
            </p>
          </section>
        )}
      </div>

      {/* CREATE / EDIT MODAL */}
      {modalMedication && (
        <MedicationModal
          medication={modalMedication === 'new' ? null : modalMedication}
          concentrationUnits={safeUnits}
          onClose={() => setModalMedication(null)}
        />
      )}
    </SecurityLayout>
  );
}

// ---------------------------------------------------------------------------
// MEDICATION CREATE / EDIT MODAL
// ---------------------------------------------------------------------------

function MedicationModal({
  medication,
  concentrationUnits,
  onClose,
}: {
  medication: Medication | null;
  concentrationUnits: Option[];
  onClose: () => void;
}) {
  const isEdit = Boolean(medication);

  const form = useForm({
    active_ingredient: medication?.active_ingredient ?? '',
    commercial_name: medication?.commercial_name ?? '',
    presentation: medication?.presentation ?? '',
    concentration: medication ? String(medication.concentration) : '',
    concentration_unit: medication?.concentration_unit ?? concentrationUnits[0]?.value ?? 'mg_ml',
    dose_min_mg_kg: medication ? String(medication.dose_min_mg_kg) : '',
    dose_max_mg_kg: medication ? String(medication.dose_max_mg_kg) : '',
  });

  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const errs: Record<string, string> = {};

    if (!form.data.active_ingredient.trim()) {
      errs.active_ingredient = 'El principio activo es obligatorio.';
    }

    if (!form.data.presentation.trim()) {
      errs.presentation = 'La presentación es obligatoria.';
    }

    const conc = parseFloat(form.data.concentration);
    if (isNaN(conc) || conc <= 0) {
      errs.concentration = 'La concentración debe ser un número positivo mayor a 0.';
    }

    const minDose = parseFloat(form.data.dose_min_mg_kg);
    if (isNaN(minDose) || minDose <= 0) {
      errs.dose_min_mg_kg = 'La dosis mínima debe ser un número positivo mayor a 0.';
    }

    const maxDose = parseFloat(form.data.dose_max_mg_kg);
    if (isNaN(maxDose) || maxDose <= 0) {
      errs.dose_max_mg_kg = 'La dosis máxima debe ser un número positivo mayor a 0.';
    } else if (!isNaN(minDose) && maxDose < minDose) {
      errs.dose_max_mg_kg = 'La dosis máxima no puede ser inferior a la dosis mínima.';
    }

    setClientErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    if (isEdit && medication) {
      form.put(`/catalogos/medicamentos/${medication.id}`, {
        onSuccess: onClose,
      });
    } else {
      form.post('/catalogos/medicamentos', {
        onSuccess: onClose,
      });
    }
  };

  return (
    <Modal
      title={isEdit ? `Editar Medicamento: ${medication?.active_ingredient}` : 'Nuevo Medicamento'}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Principio activo */}
        <div>
          <label className="block text-sm font-semibold text-on-surface">
            Principio activo <span className="text-error">*</span>
            <input
              type="text"
              required
              value={form.data.active_ingredient}
              onChange={(e) => form.setData('active_ingredient', e.target.value)}
              placeholder="Ej. Amoxicilina, Meloxicam, Cefalexina..."
              className={inputClass}
            />
          </label>
          {(clientErrors.active_ingredient || form.errors.active_ingredient) && (
            <span className="mt-1 block text-xs font-medium text-error">
              {clientErrors.active_ingredient || form.errors.active_ingredient}
            </span>
          )}
        </div>

        {/* Nombre comercial */}
        <div>
          <label className="block text-sm font-semibold text-on-surface">
            Nombre comercial (opcional)
            <input
              type="text"
              value={form.data.commercial_name}
              onChange={(e) => form.setData('commercial_name', e.target.value)}
              placeholder="Ej. Clavamox, Metacam, Rilexine..."
              className={inputClass}
            />
          </label>
          {form.errors.commercial_name && (
            <span className="mt-1 block text-xs font-medium text-error">
              {form.errors.commercial_name}
            </span>
          )}
        </div>

        {/* Presentación */}
        <div>
          <label className="block text-sm font-semibold text-on-surface">
            Presentación farmacéutica <span className="text-error">*</span>
            <input
              type="text"
              required
              value={form.data.presentation}
              onChange={(e) => form.setData('presentation', e.target.value)}
              placeholder="Ej. Suspensión oral, Tabletas 50 mg, Solución inyectable..."
              className={inputClass}
            />
          </label>
          {(clientErrors.presentation || form.errors.presentation) && (
            <span className="mt-1 block text-xs font-medium text-error">
              {clientErrors.presentation || form.errors.presentation}
            </span>
          )}
        </div>

        {/* Concentración y Unidad */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-semibold text-on-surface">
              Concentración <span className="text-error">*</span>
              <input
                type="number"
                step="any"
                min="0.0001"
                required
                value={form.data.concentration}
                onChange={(e) => form.setData('concentration', e.target.value)}
                placeholder="Ej. 50"
                className={inputClass}
              />
            </label>
            {(clientErrors.concentration || form.errors.concentration) && (
              <span className="mt-1 block text-xs font-medium text-error">
                {clientErrors.concentration || form.errors.concentration}
              </span>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-on-surface">
              Unidad de concentración <span className="text-error">*</span>
              <select
                value={form.data.concentration_unit}
                onChange={(e) =>
                  form.setData(
                    'concentration_unit',
                    e.target.value as 'mg_ml' | 'mg_unidad'
                  )
                }
                className={inputClass}
              >
                {concentrationUnits.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
            {form.errors.concentration_unit && (
              <span className="mt-1 block text-xs font-medium text-error">
                {form.errors.concentration_unit}
              </span>
            )}
          </div>
        </div>

        {/* Rango de dosis terapéutica (mg/kg) */}
        <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-primary">
            Dosificación terapéutica recomendada (mg/kg)
          </span>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-semibold text-on-surface">
                Dosis mínima (mg/kg) <span className="text-error">*</span>
                <input
                  type="number"
                  step="any"
                  min="0.0001"
                  required
                  value={form.data.dose_min_mg_kg}
                  onChange={(e) => form.setData('dose_min_mg_kg', e.target.value)}
                  placeholder="Ej. 10.0"
                  className={inputClass}
                />
              </label>
              {(clientErrors.dose_min_mg_kg || form.errors.dose_min_mg_kg) && (
                <span className="mt-1 block text-xs font-medium text-error">
                  {clientErrors.dose_min_mg_kg || form.errors.dose_min_mg_kg}
                </span>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-on-surface">
                Dosis máxima (mg/kg) <span className="text-error">*</span>
                <input
                  type="number"
                  step="any"
                  min="0.0001"
                  required
                  value={form.data.dose_max_mg_kg}
                  onChange={(e) => form.setData('dose_max_mg_kg', e.target.value)}
                  placeholder="Ej. 20.0"
                  className={inputClass}
                />
              </label>
              {(clientErrors.dose_max_mg_kg || form.errors.dose_max_mg_kg) && (
                <span className="mt-1 block text-xs font-medium text-error">
                  {clientErrors.dose_max_mg_kg || form.errors.dose_max_mg_kg}
                </span>
              )}
            </div>
          </div>
          <p className="text-[11px] text-on-surface-variant">
            Esta información se utilizará para calcular automáticamente el rango de dosis según el peso del paciente en cada consulta (UC-12).
          </p>
        </div>

        <ModalActions
          onClose={onClose}
          label={isEdit ? 'Guardar cambios' : 'Registrar medicamento'}
          disabled={form.processing}
        />
      </form>
    </Modal>
  );
}

// Modal Container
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
