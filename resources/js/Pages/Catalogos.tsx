import React, { useState } from 'react';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { SecurityLayout } from '../Components/SecurityLayout';
import { ClinicSettings, Medication, Option, PageProps, Service, Vaccine } from '../types';
import { formatMoney } from '../utils/formatters';

interface CatalogosProps extends PageProps {
  medications?: Medication[];
  concentrationUnits?: Option[];
  vaccines?: Vaccine[];
  productTypes?: Option[];
  species?: Option[];
  services?: Service[];
  clinicSettings?: ClinicSettings;
}

const defaultConcentrationUnits: Option[] = [
  { value: 'mg_ml', label: 'mg/ml' },
  { value: 'mg_unidad', label: 'mg/unidad' },
];

const defaultProductTypes: Option[] = [
  { value: 'vacuna', label: 'Vacuna' },
  { value: 'antiparasitario', label: 'Antiparasitario' },
];

const defaultSpecies: Option[] = [
  { value: 'canino', label: 'Canino' },
  { value: 'felino', label: 'Felino' },
  { value: 'ave', label: 'Ave' },
  { value: 'otro', label: 'Otro' },
];

const inputClass =
  'mt-1.5 w-full rounded-lg bg-surface-container-low px-3 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary';

export default function Catalogos({
  medications = [],
  concentrationUnits = defaultConcentrationUnits,
  vaccines = [],
  productTypes = defaultProductTypes,
  species = defaultSpecies,
  services = [],
  clinicSettings,
}: CatalogosProps) {
  const { auth } = usePage<PageProps>().props;
  const isAdmin = auth.user?.role === 'administrador';

  const [activeTab, setActiveTab] = useState<'medicamentos' | 'vacunas' | 'servicios' | 'clinica'>(
    'medicamentos'
  );
  const [modalMedication, setModalMedication] = useState<Medication | null | 'new'>(null);
  const [modalVaccine, setModalVaccine] = useState<Vaccine | null | 'new'>(null);
  const [modalService, setModalService] = useState<Service | null | 'new'>(null);

  const safeUnits = concentrationUnits.length > 0 ? concentrationUnits : defaultConcentrationUnits;
  const safeProductTypes = productTypes.length > 0 ? productTypes : defaultProductTypes;
  const safeSpecies = species.length > 0 ? species : defaultSpecies;

  const handleToggleActive = (medication: Medication) => {
    router.post(
      `/catalogos/medicamentos/${medication.id}/estado`,
      { is_active: !medication.is_active },
      { preserveScroll: true }
    );
  };

  const handleToggleVaccineActive = (vaccine: Vaccine) => {
    router.post(
      `/catalogos/vacunas/${vaccine.id}/estado`,
      { is_active: !vaccine.is_active },
      { preserveScroll: true }
    );
  };

  const handleToggleServiceActive = (service: Service) => {
    router.post(
      `/catalogos/servicios/${service.id}/estado`,
      { is_active: !service.is_active },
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
              Gestión centralizada de medicamentos, biológicos, tarifas y datos de la clínica.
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

          {activeTab === 'vacunas' && isAdmin && (
            <button
              type="button"
              onClick={() => setModalVaccine('new')}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-on-primary shadow-xs transition-colors hover:bg-primary/90"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              <span>Nueva vacuna o biológico</span>
            </button>
          )}

          {activeTab === 'servicios' && isAdmin && (
            <button
              type="button"
              onClick={() => setModalService('new')}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-on-primary shadow-xs transition-colors hover:bg-primary/90"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              <span>Nuevo servicio</span>
            </button>
          )}
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-2 border-b border-surface-container-high/60 pb-1 overflow-x-auto">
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
            <span className="rounded-full bg-surface-container-high/80 px-2 py-0.5 text-xs">
              {vaccines.length}
            </span>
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
            <span className="rounded-full bg-surface-container-high/80 px-2 py-0.5 text-xs">
              {services.length}
            </span>
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={() => setActiveTab('clinica')}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-all ${
                activeTab === 'clinica'
                  ? 'bg-primary-container text-on-primary shadow-xs'
                  : 'bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">store</span>
              <span>Datos de la Clínica</span>
            </button>
          )}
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

        {/* TAB 2: VACUNAS Y BIOLÓGICOS */}
        {activeTab === 'vacunas' && (
          <section className="overflow-hidden rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-surface-container-low text-xs font-semibold uppercase text-on-surface-variant">
                  <tr>
                    <th className="p-4">Nombre</th>
                    <th className="p-4">Laboratorio</th>
                    <th className="p-4">Tipo</th>
                    <th className="p-4">Especies compatibles</th>
                    <th className="p-4">Esquema</th>
                    <th className="p-4">Intervalo</th>
                    <th className="p-4">Refuerzo</th>
                    <th className="p-4">Estado</th>
                    {isAdmin && <th className="p-4 text-right">Acciones</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container-high/30">
                  {vaccines.map((vac) => (
                    <tr
                      key={vac.id}
                      className={`hover:bg-surface-container-low/40 transition-colors ${
                        !vac.is_active ? 'opacity-60' : ''
                      }`}
                    >
                      <td className="p-4 font-bold text-on-surface">{vac.name}</td>
                      <td className="p-4 text-on-surface-variant">{vac.laboratory}</td>
                      <td className="p-4">
                        <span className="inline-block rounded-md bg-surface-container px-2.5 py-1 text-xs font-semibold text-on-surface">
                          {vac.product_type_label || (vac.product_type === 'vacuna' ? 'Vacuna' : 'Antiparasitario')}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex flex-wrap gap-1">
                          {(vac.species_labels || vac.species || []).map((sp, idx) => (
                            <span
                              key={idx}
                              className="rounded-md bg-surface-container-high px-2 py-0.5 text-xs font-medium text-on-surface-variant"
                            >
                              {sp}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="p-4 font-medium text-on-surface">
                        {vac.doses_count === 1 ? '1 dosis' : `${vac.doses_count} dosis`}
                      </td>
                      <td className="p-4 text-on-surface-variant">
                        {vac.interval_days ? `${vac.interval_days} días` : 'Sin intervalo'}
                      </td>
                      <td className="p-4 text-xs font-medium">
                        {vac.requires_booster ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-secondary">
                            <span className="material-symbols-outlined text-[14px]">check_circle</span>
                            Periódico
                          </span>
                        ) : (
                          <span className="text-on-surface-variant">No</span>
                        )}
                      </td>
                      <td className="p-4">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            vac.is_active
                              ? 'bg-secondary-container text-on-secondary-container'
                              : 'bg-surface-container-high text-on-surface-variant'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              vac.is_active ? 'bg-secondary' : 'bg-outline'
                            }`}
                          />
                          <span>{vac.is_active ? 'Activo' : 'Inactivo'}</span>
                        </span>
                      </td>
                      {isAdmin && (
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setModalVaccine(vac)}
                              className="rounded-lg bg-surface-container px-2.5 py-1.5 text-xs font-semibold text-primary hover:bg-surface-container-high transition-colors"
                            >
                              Editar
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleVaccineActive(vac)}
                              className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                                vac.is_active
                                  ? 'bg-surface-container text-on-surface-variant hover:text-error'
                                  : 'bg-secondary-container text-on-secondary-container hover:bg-secondary-container/80'
                              }`}
                            >
                              {vac.is_active ? 'Desactivar' : 'Activar'}
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                  {vaccines.length === 0 && (
                    <tr>
                      <td
                        colSpan={isAdmin ? 9 : 8}
                        className="p-12 text-center text-sm text-on-surface-variant"
                      >
                        No hay vacunas ni antiparasitarios registrados en el catálogo.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* TAB 3: SERVICIOS */}
        {activeTab === 'servicios' && (
          <section className="overflow-hidden rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-surface-container-low text-xs font-semibold uppercase text-on-surface-variant">
                  <tr>
                    <th className="p-4">Servicio</th>
                    <th className="p-4">Descripción</th>
                    <th className="p-4">Tarifa Vigente</th>
                    <th className="p-4">Estado</th>
                    {isAdmin && <th className="p-4 text-right">Acciones</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container-high/30">
                  {services.map((service) => (
                    <tr
                      key={service.id}
                      className={`hover:bg-surface-container-low/40 transition-colors ${
                        !service.is_active ? 'opacity-60' : ''
                      }`}
                    >
                      <td className="p-4 font-bold text-on-surface">{service.name}</td>
                      <td className="p-4 text-on-surface-variant">
                        {service.description || '—'}
                      </td>
                      <td className="p-4 font-semibold text-primary">
                        {formatMoney(service.price)}
                      </td>
                      <td className="p-4">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            service.is_active
                              ? 'bg-secondary-container text-on-secondary-container'
                              : 'bg-surface-container-high text-on-surface-variant'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              service.is_active ? 'bg-secondary' : 'bg-outline'
                            }`}
                          />
                          <span>{service.is_active ? 'Activo' : 'Inactivo'}</span>
                        </span>
                      </td>
                      {isAdmin && (
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setModalService(service)}
                              className="rounded-lg bg-surface-container px-2.5 py-1.5 text-xs font-semibold text-primary hover:bg-surface-container-high transition-colors"
                            >
                              Editar
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleServiceActive(service)}
                              className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                                service.is_active
                                  ? 'bg-surface-container text-on-surface-variant hover:text-error'
                                  : 'bg-secondary-container text-on-secondary-container hover:bg-secondary-container/80'
                              }`}
                            >
                              {service.is_active ? 'Desactivar' : 'Activar'}
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                  {services.length === 0 && (
                    <tr>
                      <td
                        colSpan={isAdmin ? 5 : 4}
                        className="p-12 text-center text-sm text-on-surface-variant"
                      >
                        No hay servicios médicos registrados en el catálogo.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* TAB 4: DATOS DE LA CLÍNICA */}
        {activeTab === 'clinica' && isAdmin && (
          <ClinicSettingsCard clinicSettings={clinicSettings} />
        )}
      </div>

      {/* CREATE / EDIT MODAL MEDICATIONS */}
      {modalMedication && (
        <MedicationModal
          medication={modalMedication === 'new' ? null : modalMedication}
          concentrationUnits={safeUnits}
          onClose={() => setModalMedication(null)}
        />
      )}

      {/* CREATE / EDIT MODAL VACCINES */}
      {modalVaccine && (
        <VaccineModal
          vaccine={modalVaccine === 'new' ? null : modalVaccine}
          productTypes={safeProductTypes}
          speciesOptions={safeSpecies}
          onClose={() => setModalVaccine(null)}
        />
      )}

      {/* CREATE / EDIT MODAL SERVICES */}
      {modalService && (
        <ServiceModal
          service={modalService === 'new' ? null : modalService}
          onClose={() => setModalService(null)}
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

// ---------------------------------------------------------------------------
// VACCINE CREATE / EDIT MODAL
// ---------------------------------------------------------------------------
function VaccineModal({
  vaccine,
  productTypes,
  speciesOptions,
  onClose,
}: {
  vaccine: Vaccine | null;
  productTypes: Option[];
  speciesOptions: Option[];
  onClose: () => void;
}) {
  const isEdit = Boolean(vaccine);
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});

  const form = useForm({
    name: vaccine?.name || '',
    laboratory: vaccine?.laboratory || '',
    product_type: vaccine?.product_type || (productTypes[0]?.value || 'vacuna'),
    species: vaccine?.species ? [...vaccine.species] : ['canino'],
    doses_count: vaccine?.doses_count ? String(vaccine.doses_count) : '1',
    interval_days: vaccine?.interval_days ? String(vaccine.interval_days) : '',
    requires_booster: Boolean(vaccine?.requires_booster),
  });

  const validate = (): boolean => {
    const errs: Record<string, string> = {};

    if (!form.data.name.trim()) {
      errs.name = 'El nombre de la vacuna o biológico es obligatorio.';
    }

    if (!form.data.laboratory.trim()) {
      errs.laboratory = 'El laboratorio fabricante es obligatorio.';
    }

    if (form.data.species.length === 0) {
      errs.species = 'Selecciona al menos una especie compatible.';
    }

    const doses = parseInt(form.data.doses_count, 10);
    if (isNaN(doses) || doses < 1) {
      errs.doses_count = 'El número de dosis debe ser un número entero mayor o igual a 1.';
    }

    if (form.data.interval_days) {
      const interval = parseInt(form.data.interval_days, 10);
      if (isNaN(interval) || interval < 1) {
        errs.interval_days = 'El intervalo en días debe ser un número entero mayor o igual a 1.';
      }
    }

    setClientErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      ...form.data,
      doses_count: parseInt(form.data.doses_count, 10),
      interval_days: form.data.interval_days ? parseInt(form.data.interval_days, 10) : null,
      requires_booster: Boolean(form.data.requires_booster),
    };

    if (isEdit && vaccine) {
      form.transform(() => payload);
      form.put(`/catalogos/vacunas/${vaccine.id}`, {
        onSuccess: onClose,
      });
    } else {
      form.transform(() => payload);
      form.post('/catalogos/vacunas', {
        onSuccess: onClose,
      });
    }
  };

  return (
    <Modal
      title={isEdit ? `Editar Biológico: ${vaccine?.name}` : 'Nueva Vacuna o Biológico'}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Nombre del biológico */}
        <div>
          <label className="block text-sm font-semibold text-on-surface">
            Nombre de la vacuna / biológico <span className="text-error">*</span>
            <input
              type="text"
              required
              value={form.data.name}
              onChange={(e) => form.setData('name', e.target.value)}
              placeholder="Ej. Séxtuple Canina, Antirrábica, Triple Felina..."
              className={inputClass}
            />
          </label>
          {(clientErrors.name || form.errors.name) && (
            <span className="mt-1 block text-xs font-medium text-error">
              {clientErrors.name || form.errors.name}
            </span>
          )}
        </div>

        {/* Laboratorio */}
        <div>
          <label className="block text-sm font-semibold text-on-surface">
            Laboratorio fabricante <span className="text-error">*</span>
            <input
              type="text"
              required
              value={form.data.laboratory}
              onChange={(e) => form.setData('laboratory', e.target.value)}
              placeholder="Ej. Zoetis, Boehringer Ingelheim, MSD, Virbac..."
              className={inputClass}
            />
          </label>
          {(clientErrors.laboratory || form.errors.laboratory) && (
            <span className="mt-1 block text-xs font-medium text-error">
              {clientErrors.laboratory || form.errors.laboratory}
            </span>
          )}
        </div>

        {/* Tipo de producto */}
        <div>
          <label className="block text-sm font-semibold text-on-surface">
            Tipo de producto <span className="text-error">*</span>
            <select
              value={form.data.product_type}
              onChange={(e) => form.setData('product_type', e.target.value as 'vacuna' | 'antiparasitario')}
              className={inputClass}
            >
              {productTypes.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
          {form.errors.product_type && (
            <span className="mt-1 block text-xs font-medium text-error">
              {form.errors.product_type}
            </span>
          )}
        </div>

        {/* Especies compatibles (multi-select) */}
        <div>
          <span className="block text-sm font-semibold text-on-surface">
            Especies compatibles <span className="text-error">*</span>
          </span>
          <p className="mt-0.5 text-xs text-on-surface-variant">
            Selecciona una o más especies autorizadas para este biológico (RN-06).
          </p>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {speciesOptions.map((sp) => {
              const isChecked = form.data.species.includes(sp.value);
              return (
                <label
                  key={sp.value}
                  className={`flex items-center gap-2 rounded-xl border p-2.5 text-xs font-semibold cursor-pointer transition-colors ${
                    isChecked
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-surface-container-high bg-surface-container-low text-on-surface hover:bg-surface-container'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={(e) => {
                      if (e.target.checked) {
                        form.setData('species', [...form.data.species, sp.value]);
                      } else {
                        form.setData(
                          'species',
                          form.data.species.filter((s) => s !== sp.value)
                        );
                      }
                    }}
                    className="rounded text-primary focus:ring-primary"
                  />
                  <span>{sp.label}</span>
                </label>
              );
            })}
          </div>
          {(clientErrors.species || form.errors.species) && (
            <span className="mt-1 block text-xs font-medium text-error">
              {clientErrors.species || form.errors.species}
            </span>
          )}
        </div>

        {/* Dosis e Intervalo */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-semibold text-on-surface">
              Número de dosis iniciales <span className="text-error">*</span>
              <input
                type="number"
                step="1"
                min="1"
                required
                value={form.data.doses_count}
                onChange={(e) => form.setData('doses_count', e.target.value)}
                placeholder="Ej. 1, 3"
                className={inputClass}
              />
            </label>
            <span className="mt-0.5 block text-[11px] text-on-surface-variant">
              Dosis requeridas en el esquema inicial (≥ 1).
            </span>
            {(clientErrors.doses_count || form.errors.doses_count) && (
              <span className="mt-1 block text-xs font-medium text-error">
                {clientErrors.doses_count || form.errors.doses_count}
              </span>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-on-surface">
              Intervalo entre dosis (días)
              <input
                type="number"
                step="1"
                min="1"
                value={form.data.interval_days}
                onChange={(e) => form.setData('interval_days', e.target.value)}
                placeholder="Ej. 21, 30, 365"
                className={inputClass}
              />
            </label>
            <span className="mt-0.5 block text-[11px] text-on-surface-variant">
              Dejar vacío si no aplica o es dosis única.
            </span>
            {(clientErrors.interval_days || form.errors.interval_days) && (
              <span className="mt-1 block text-xs font-medium text-error">
                {clientErrors.interval_days || form.errors.interval_days}
              </span>
            )}
          </div>
        </div>

        {/* Requiere refuerzo periódico */}
        <label className="flex items-start gap-3 rounded-xl border border-surface-container-high/80 bg-surface-container-low p-3.5 text-xs cursor-pointer">
          <input
            type="checkbox"
            checked={form.data.requires_booster}
            onChange={(e) => form.setData('requires_booster', e.target.checked)}
            className="mt-0.5 rounded text-primary focus:ring-primary"
          />
          <div>
            <span className="block text-sm font-semibold text-on-surface">
              Requiere refuerzo periódico posterior al esquema
            </span>
            <span className="text-xs text-on-surface-variant">
              Por ejemplo, revacunación anual (antirrábica) o refuerzo periódico cada 6 o 12 meses.
            </span>
          </div>
        </label>

        <ModalActions
          onClose={onClose}
          label={isEdit ? 'Guardar cambios' : 'Registrar biológico'}
          disabled={form.processing}
        />
      </form>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// SERVICE CREATE / EDIT MODAL
// ---------------------------------------------------------------------------

function ServiceModal({
  service,
  onClose,
}: {
  service: Service | null;
  onClose: () => void;
}) {
  const isEdit = Boolean(service);

  const form = useForm({
    name: service?.name ?? '',
    description: service?.description ?? '',
    price: service ? String(service.price) : '',
  });

  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const errs: Record<string, string> = {};

    if (!form.data.name.trim()) {
      errs.name = 'El nombre del servicio es obligatorio.';
    }

    const priceNum = parseFloat(form.data.price);
    if (isNaN(priceNum) || priceNum <= 0) {
      errs.price = 'El precio debe ser un número positivo mayor a 0.';
    }

    setClientErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    if (isEdit && service) {
      form.put(`/catalogos/servicios/${service.id}`, {
        onSuccess: onClose,
      });
    } else {
      form.post('/catalogos/servicios', {
        onSuccess: onClose,
      });
    }
  };

  return (
    <Modal
      title={isEdit ? `Editar Servicio: ${service?.name}` : 'Nuevo Servicio'}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-on-surface">
            Nombre del servicio <span className="text-error">*</span>
            <input
              type="text"
              required
              value={form.data.name}
              onChange={(e) => form.setData('name', e.target.value)}
              placeholder="Ej. Consulta general, Cirugía menor, Vacunación..."
              className={inputClass}
            />
          </label>
          {(clientErrors.name || form.errors.name) && (
            <span className="mt-1 block text-xs font-medium text-error">
              {clientErrors.name || form.errors.name}
            </span>
          )}
        </div>

        <div>
          <label className="block text-sm font-semibold text-on-surface">
            Descripción (opcional)
            <textarea
              rows={3}
              value={form.data.description}
              onChange={(e) => form.setData('description', e.target.value)}
              placeholder="Detalles sobre lo que incluye la prestación médica..."
              className={inputClass}
            />
          </label>
          {(clientErrors.description || form.errors.description) && (
            <span className="mt-1 block text-xs font-medium text-error">
              {clientErrors.description || form.errors.description}
            </span>
          )}
        </div>

        <div>
          <label className="block text-sm font-semibold text-on-surface">
            Tarifa / Precio (Bs) <span className="text-error">*</span>
            <input
              type="number"
              step="0.01"
              min="0.01"
              required
              value={form.data.price}
              onChange={(e) => form.setData('price', e.target.value)}
              placeholder="Ej. 120.00"
              className={inputClass}
            />
          </label>
          <span className="mt-1 block text-[11px] text-on-surface-variant">
            El sistema valida que el precio sea mayor a cero. Las modificaciones aplican solo a atenciones posteriores.
          </span>
          {(clientErrors.price || form.errors.price) && (
            <span className="mt-1 block text-xs font-medium text-error">
              {clientErrors.price || form.errors.price}
            </span>
          )}
        </div>

        <ModalActions
          onClose={onClose}
          label={isEdit ? 'Guardar cambios' : 'Registrar servicio'}
          disabled={form.processing}
        />
      </form>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// CLINIC SETTINGS CARD
// ---------------------------------------------------------------------------

function ClinicSettingsCard({ clinicSettings }: { clinicSettings?: ClinicSettings }) {
  const form = useForm<{
    name: string;
    nit: string;
    address: string;
    phone: string;
    logo: File | null;
  }>({
    name: clinicSettings?.name ?? '',
    nit: clinicSettings?.nit ?? '',
    address: clinicSettings?.address ?? '',
    phone: clinicSettings?.phone ?? '',
    logo: null,
  });

  const [logoPreview, setLogoPreview] = useState<string | null>(
    clinicSettings?.logo_url ?? null
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    form.setData('logo', file);
    if (file) {
      setLogoPreview(URL.createObjectURL(file));
    } else {
      setLogoPreview(clinicSettings?.logo_url ?? null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    form.post('/catalogos/clinica', {
      forceFormData: true,
      preserveScroll: true,
    });
  };

  return (
    <section className="rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-6 sm:p-8 shadow-xs">
      <div className="max-w-2xl">
        <div className="flex items-center gap-3 border-b border-surface-container-high/40 pb-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-on-primary">
            <span className="material-symbols-outlined text-[24px]">apartment</span>
          </div>
          <div>
            <h2 className="text-lg font-bold text-on-surface">Datos Institucionales de la Clínica</h2>
            <p className="text-xs text-on-surface-variant">
              Estos datos y el logo se mostrarán en la cabecera de recetas médicas, carnets y certificados de vacunación, y comprobantes de cobro.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label className="block text-sm font-semibold text-on-surface">
              Nombre de la Clínica <span className="text-error">*</span>
              <input
                type="text"
                required
                value={form.data.name}
                onChange={(e) => form.setData('name', e.target.value)}
                placeholder="Ej. Clínica Veterinaria San Roque"
                className={inputClass}
              />
            </label>
            {form.errors.name && (
              <span className="mt-1 block text-xs font-medium text-error">{form.errors.name}</span>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-semibold text-on-surface">
                NIT / Identificación Tributaria <span className="text-error">*</span>
                <input
                  type="text"
                  required
                  value={form.data.nit}
                  onChange={(e) => form.setData('nit', e.target.value)}
                  placeholder="Ej. 1028495023"
                  className={inputClass}
                />
              </label>
              {form.errors.nit && (
                <span className="mt-1 block text-xs font-medium text-error">{form.errors.nit}</span>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-on-surface">
                Teléfono de Contacto <span className="text-error">*</span>
                <input
                  type="text"
                  required
                  value={form.data.phone}
                  onChange={(e) => form.setData('phone', e.target.value)}
                  placeholder="Ej. +591 2 2456789 / 70123456"
                  className={inputClass}
                />
              </label>
              {form.errors.phone && (
                <span className="mt-1 block text-xs font-medium text-error">{form.errors.phone}</span>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-on-surface">
              Dirección de la Clínica <span className="text-error">*</span>
              <input
                type="text"
                required
                value={form.data.address}
                onChange={(e) => form.setData('address', e.target.value)}
                placeholder="Ej. Av. 6 de Agosto #2450, Sopocachi, La Paz"
                className={inputClass}
              />
            </label>
            {form.errors.address && (
              <span className="mt-1 block text-xs font-medium text-error">{form.errors.address}</span>
            )}
          </div>

          {/* Logo upload with preview */}
          <div>
            <span className="block text-sm font-semibold text-on-surface">Logo de la Clínica</span>
            <span className="text-xs text-on-surface-variant">
              Formatos permitidos: PNG o JPG. Tamaño máximo: 2 MB.
            </span>

            <div className="mt-3 flex items-center gap-4">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-surface-container-high bg-surface-container-low overflow-hidden">
                {logoPreview ? (
                  <img
                    src={logoPreview}
                    alt="Logo de la clínica"
                    className="h-full w-full object-contain p-1"
                  />
                ) : (
                  <span className="material-symbols-outlined text-[32px] text-outline">
                    image
                  </span>
                )}
              </div>

              <div className="flex-1">
                <input
                  type="file"
                  accept="image/png,image/jpeg"
                  onChange={handleFileChange}
                  className="block w-full text-xs text-on-surface-variant file:mr-4 file:rounded-xl file:border-0 file:bg-surface-container-high file:px-4 file:py-2 file:text-xs file:font-semibold file:text-on-surface hover:file:bg-surface-container-high/80 cursor-pointer"
                />
                {form.errors.logo && (
                  <span className="mt-1 block text-xs font-medium text-error">{form.errors.logo}</span>
                )}
              </div>
            </div>
          </div>

          <div className="pt-4">
            <button
              type="submit"
              disabled={form.processing}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-sm font-bold text-on-primary shadow-xs transition-colors hover:bg-primary/90 disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-[18px]">save</span>
              <span>Guardar datos de la clínica</span>
            </button>
          </div>
        </form>
      </div>
    </section>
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
