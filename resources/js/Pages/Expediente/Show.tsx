import React, { useEffect, useId, useMemo, useState } from 'react';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { SecurityLayout } from '../../Components/SecurityLayout';
import {
  Attachment,
  BackgroundEntry,
  Consultation,
  ConsultationServiceItem,
  DoseCalculationResult,
  Medication,
  NextDoseResult,
  Note,
  Option,
  Owner,
  PageProps,
  Pet,
  ServiceOption,
  Treatment,
  Vaccine,
  VaccineAlert,
  VaccineApplication,
  WeightPoint,
} from '../../types';
import { formatMoney, todayLocal, whatsappUrl, parseDate } from '../../utils/formatters';

interface ExpedienteShowProps extends PageProps {
  pet: Pet & { current_weight: number | null };
  owner: Owner;
  background: BackgroundEntry[];
  consultations: Consultation[];
  appointment: { id: number; reason: string } | null;
  openConsultationId?: number | null;
  diagnosisTypes: Option[];
  noteTypes: Option[];
  backgroundTypes: Option[];
  studyTypes: Option[];
  medications?: Medication[];
  routes?: Option[];
  treatments?: Treatment[];
  vaccines?: Vaccine[];
  vaccinations?: VaccineApplication[];
  vaccineAlerts?: VaccineAlert[];
  vaccinationCardUrl?: string;
  serviceOptions?: ServiceOption[];
}

const inputClass =
  'mt-1.5 w-full rounded-lg bg-surface-container-low px-3 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary';

const defaultDiagnosisTypes: Option[] = [
  { value: 'presuntivo', label: 'Presuntivo' },
  { value: 'definitivo', label: 'Definitivo' },
];

const defaultNoteTypes: Option[] = [
  { value: 'evolucion', label: 'Evolución médica' },
  { value: 'aclaratoria', label: 'Nota aclaratoria' },
];

const defaultBackgroundTypes: Option[] = [
  { value: 'alergia', label: 'Alergia' },
  { value: 'enfermedad_cronica', label: 'Enfermedad crónica' },
  { value: 'antecedente', label: 'Antecedente relevante' },
];

const defaultStudyTypes: Option[] = [
  { value: 'laboratorio', label: 'Laboratorio' },
  { value: 'radiografia', label: 'Radiografía' },
  { value: 'ecografia', label: 'Ecografía' },
  { value: 'otro', label: 'Otro' },
];

const defaultAdministrationRoutes: Option[] = [
  { value: 'oral', label: 'Oral' },
  { value: 'subcutanea', label: 'Subcutánea' },
  { value: 'intramuscular', label: 'Intramuscular' },
  { value: 'intravenosa', label: 'Intravenosa' },
  { value: 'topica', label: 'Tópica' },
  { value: 'oftalmica', label: 'Oftálmica' },
  { value: 'otica', label: 'Ótica' },
  { value: 'otra', label: 'Otra' },
];

export default function Show({
  pet,
  owner,
  background = [],
  consultations = [],
  appointment = null,
  openConsultationId = null,
  diagnosisTypes = defaultDiagnosisTypes,
  noteTypes = defaultNoteTypes,
  backgroundTypes = defaultBackgroundTypes,
  studyTypes = defaultStudyTypes,
  medications = [],
  routes = defaultAdministrationRoutes,
  treatments = [],
  vaccines = [],
  vaccinations = [],
  vaccineAlerts = [],
  vaccinationCardUrl,
  serviceOptions = [],
}: ExpedienteShowProps) {
  const { auth } = usePage<PageProps>().props;
  const isVet = auth.user?.role === 'veterinario';
  const isPetBlocked = pet.status === 'fallecido' || pet.status === 'baja';

  // Defensive pet & owner display helpers
  const ownerFullName =
    owner?.full_name ||
    `${owner?.first_name || ''} ${owner?.last_name || ''}`.trim() ||
    'Propietario';
  const petSpeciesLabel = pet.species_label || pet.species || 'Mascota';
  const petSexLabel = pet.sex_label || pet.sex || '—';
  const petStatusLabel = pet.status_label || pet.status || 'Activo';

  // Active Tab
  const [activeTab, setActiveTab] = useState<'consultas' | 'peso' | 'tratamientos' | 'vacunas'>(
    'consultas'
  );

  // Selected consultation for focused detail view (defaults to latest or null)
  const sortedConsultations = [...consultations].sort(
    (a, b) => parseDate(b.created_at).getTime() - parseDate(a.created_at).getTime()
  );
  const [selectedConsultationId, setSelectedConsultationId] = useState<number | null>(
    sortedConsultations[0]?.id ?? null
  );

  // Modals state
  const [showNewConsultation, setShowNewConsultation] = useState(false);
  const [editingConsultation, setEditingConsultation] = useState<Consultation | null>(null);
  const [closingConsultation, setClosingConsultation] = useState<Consultation | null>(null);
  const [noteConsultation, setNoteConsultation] = useState<Consultation | null>(null);
  const [attachmentConsultation, setAttachmentConsultation] = useState<Consultation | null>(null);
  const [voidingAttachment, setVoidingAttachment] = useState<Attachment | null>(null);
  const [showAddBackground, setShowAddBackground] = useState(false);
  const [prescribeConsultation, setPrescribeConsultation] = useState<Consultation | null>(null);
  const [showApplyVaccine, setShowApplyVaccine] = useState(false);

  // Background categorization
  const allergies = background.filter((item) => item.type === 'alergia');
  const otherBackground = background.filter((item) => item.type !== 'alergia');

  // Active medications for prescribing
  const activeMedications = medications.filter((m) => m.is_active);
  const safeRoutes = routes.length > 0 ? routes : defaultAdministrationRoutes;

  // Weight history state
  const [weightFrom, setWeightFrom] = useState('');
  const [weightTo, setWeightTo] = useState('');
  const [weightPoints, setWeightPoints] = useState<WeightPoint[]>([]);
  const [weightMessage, setWeightMessage] = useState<string | null>(null);
  const [weightLoading, setWeightLoading] = useState(false);

  const fetchWeightHistory = async (from = weightFrom, to = weightTo) => {
    setWeightLoading(true);
    try {
      const params = new URLSearchParams();
      if (from) params.set('from', from);
      if (to) params.set('to', to);
      const res = await fetch(`/mascotas/${pet.id}/peso?${params.toString()}`, {
        headers: { Accept: 'application/json' },
      });
      if (res.ok) {
        const data = await res.json();
        setWeightPoints(data.points ?? []);
        setWeightMessage(data.message ?? null);
      }
    } catch {
      // Handled gracefully
    } finally {
      setWeightLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'peso') {
      fetchWeightHistory();
    }
  }, [activeTab]);

  return (
    <SecurityLayout currentView="expediente">
      <Head title={`Historia Clínica - ${pet.name}`} />

      <div className="flex flex-col gap-space-lg">
        {/* Breadcrumb & Navigation */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <Link
              href="/expediente"
              className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
            >
              <span className="material-symbols-outlined text-[18px]">arrow_back</span>
              <span>Volver a expedientes</span>
            </Link>
            <p className="mt-2 font-label-md text-label-md font-bold uppercase tracking-wider text-secondary">
              Historia Clínica Integral
            </p>
            <h1 className="mt-0.5 font-display-lg text-display-lg text-on-surface">
              {pet.name}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={vaccinationCardUrl || `/mascotas/${pet.id}/carnet-vacunas`}
              className="inline-flex items-center gap-2 rounded-xl bg-surface-container px-3.5 py-2.5 text-sm font-semibold text-on-surface hover:bg-surface-container-high transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">badge</span>
              <span>Carnet de vacunas</span>
            </a>
            {!isPetBlocked && isVet && (
              <button
                type="button"
                onClick={() => setShowNewConsultation(true)}
                disabled={appointment === null}
                title={
                  appointment !== null
                    ? undefined
                    : openConsultationId !== null
                      ? `Ya hay una consulta abierta (#${openConsultationId}). Ciérrela antes de iniciar otra.`
                      : 'Inicie la consulta desde la Cola de atención con «Atender».'
                }
                className="relative inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-on-primary shadow-xs transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">{appointment === null ? 'lock' : 'medical_services'}</span>
                <span>Nueva Consulta</span>
              </button>
            )}
            {isVet && (
              <button
                type="button"
                onClick={() => setShowAddBackground(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-surface-container px-3.5 py-2.5 text-sm font-semibold text-on-surface hover:bg-surface-container-high transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">playlist_add</span>
                <span>+ Antecedente</span>
              </button>
            )}
          </div>
        </div>

        {isVet && !isPetBlocked && appointment === null && (
          <div className="flex items-center gap-3 rounded-2xl border border-surface-container-high/60 bg-surface-container-low p-4 text-sm text-on-surface-variant">
            <span className="material-symbols-outlined text-[22px] text-outline" aria-hidden="true">lock</span>
            <p>
              {openConsultationId !== null
                ? <>Este paciente ya tiene una consulta abierta (<strong className="font-semibold text-on-surface">#{openConsultationId}</strong>). Ciérrela antes de iniciar otra.</>
                : <>Para iniciar una consulta, atienda al paciente desde la <Link href="/cola" className="font-semibold text-primary hover:underline">Cola de atención</Link> con «Atender».</>}
            </p>
          </div>
        )}

        {/* Appointment Banner when arrived from Queue */}
        {appointment && (
          <div className="flex items-center gap-3 rounded-2xl border border-secondary/30 bg-secondary-container/60 p-4 text-on-secondary-container">
            <span className="material-symbols-outlined text-[24px] text-secondary">
              notifications_active
            </span>
            <div className="text-sm">
              <strong className="font-semibold">Atendiendo cita de la cola de espera:</strong> Cita #{appointment.id}
              {appointment.reason && (
                <span className="ml-1 text-on-secondary-container/90">
                  · Motivo registrado: &ldquo;{appointment.reason}&rdquo;
                </span>
              )}
            </div>
          </div>
        )}

        {/* Patient Blocked Notice */}
        {isPetBlocked && (
          <div className="flex items-center gap-3 rounded-2xl border border-error/30 bg-error-container p-4 text-on-error-container">
            <span className="material-symbols-outlined text-[24px] text-error">block</span>
            <div className="text-sm">
              <strong>Paciente en estado {petStatusLabel}:</strong> Por normativa clínica (RN-08),
              un paciente dado de baja o fallecido no puede recibir nuevas citas, consultas ni vacunas.
              {pet.status_reason && (
                <div className="mt-0.5 text-xs opacity-90">
                  Motivo: {pet.status_reason}
                  {pet.status_date ? ` (${parseDate(pet.status_date).toLocaleDateString('es-ES')})` : ''}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Vaccine Alerts Banner (UC-08 step 5 / RU-VET-07 / S4) */}
        {vaccineAlerts.length > 0 && !isPetBlocked && (
          <div className="flex flex-col gap-2.5 rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-outline">
                <span className="material-symbols-outlined text-[18px] text-primary">notification_important</span>
                Alertas de Vacunación y Biológicos ({vaccineAlerts.length})
              </span>
              <button
                type="button"
                onClick={() => setActiveTab('vacunas')}
                className="text-xs font-semibold text-primary hover:underline cursor-pointer"
              >
                Ver esquema completo →
              </button>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {vaccineAlerts.map((alert, idx) => {
                const isOverdue = alert.status === 'vencida';
                return (
                  <div
                    key={idx}
                    className={`flex items-start justify-between gap-3 rounded-xl border p-3 text-xs ${
                      isOverdue
                        ? 'border-error/40 bg-error-container text-on-error-container'
                        : 'border-amber-400/40 bg-amber-500/10 text-amber-900 dark:text-amber-200'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <span className={`material-symbols-outlined text-[20px] ${isOverdue ? 'text-error' : 'text-amber-600 dark:text-amber-400'}`}>
                        {isOverdue ? 'error' : 'warning'}
                      </span>
                      <div>
                        <strong className="block font-bold">{alert.vaccine_name}</strong>
                        <p className="mt-0.5 text-[11px] opacity-90">
                          Próxima dosis:{' '}
                          {alert.next_dose_date
                            ? parseDate(alert.next_dose_date).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })
                            : 'Pendiente'}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        isOverdue
                          ? 'bg-error text-on-error'
                          : 'bg-amber-500 text-white dark:bg-amber-600'
                      }`}
                    >
                      {alert.status_label || (isOverdue ? 'Vencida' : 'Próxima')}{' '}
                      {alert.days < 0 ? `(hace ${Math.abs(alert.days)}d)` : `(en ${alert.days}d)`}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Patient & Owner Hero Card */}
        <section className="relative overflow-hidden rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-6 shadow-xs">
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Patient Info (7 cols) */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start lg:col-span-7">
              <div className="flex h-20 w-20 flex-shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-2 ring-primary/20">
                <span className="material-symbols-outlined text-[40px]">pets</span>
              </div>

              <div className="flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-2xl font-bold text-on-surface">{pet.name}</h2>
                  <span className="rounded-full bg-secondary-container px-2.5 py-0.5 text-xs font-bold text-on-secondary-container">
                    {petSpeciesLabel}
                  </span>
                  <span className="rounded-full bg-surface-container-high px-2.5 py-0.5 text-xs font-semibold text-on-surface-variant">
                    {pet.breed || 'Sin raza'}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      pet.status === 'activo'
                        ? 'bg-secondary-container text-on-secondary-container'
                        : 'bg-error-container text-on-error-container'
                    }`}
                  >
                    {petStatusLabel}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-on-surface-variant sm:grid-cols-3">
                  <div>
                    <span className="text-outline">Sexo:</span>{' '}
                    <strong className="text-on-surface">{petSexLabel}</strong>
                  </div>
                  <div>
                    <span className="text-outline">Edad:</span>{' '}
                    <strong className="text-on-surface">{pet.age_label || '—'}</strong>
                  </div>
                  <div>
                    <span className="text-outline">Esterilizado:</span>{' '}
                    <strong className="text-on-surface">{pet.is_sterilized ? 'Sí' : 'No'}</strong>
                  </div>
                  <div>
                    <span className="text-outline">Color:</span>{' '}
                    <strong className="text-on-surface">{pet.color || '—'}</strong>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-outline">Señas:</span>{' '}
                    <strong className="text-on-surface">{pet.distinguishing_marks || 'Ninguna'}</strong>
                  </div>
                </div>

                {/* Vitals Summary Strip: Current Weight & Date */}
                <div className="mt-2 inline-flex items-center gap-3 rounded-xl border border-primary/20 bg-primary/5 px-3.5 py-2 text-xs">
                  <span className="material-symbols-outlined text-[20px] text-primary">scale</span>
                  <div>
                    <span className="text-on-surface-variant">Peso actual registrado:</span>{' '}
                    <strong className="text-sm font-bold text-primary">
                      {pet.current_weight !== null && pet.current_weight !== undefined
                        ? `${pet.current_weight} kg`
                        : 'Sin registro'}
                    </strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Owner Info & Contact (5 cols) */}
            <div className="flex flex-col justify-between rounded-xl border border-surface-container-high/60 bg-surface-container-low/40 p-4 lg:col-span-5">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-outline">
                    Propietario / Tutor
                  </span>
                  <Link
                    href={`/propietarios/${owner.id}`}
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    Ver perfil →
                  </Link>
                </div>
                <h3 className="mt-1 font-bold text-on-surface">{ownerFullName}</h3>
                <div className="mt-2 space-y-1 text-xs text-on-surface-variant">
                  <p>
                    <span className="text-outline">CI:</span> {owner.ci}
                  </p>
                  <p>
                    <span className="text-outline">Teléfono:</span> {owner.phone}
                  </p>
                  {owner.email && (
                    <p className="truncate">
                      <span className="text-outline">Correo:</span> {owner.email}
                    </p>
                  )}
                  {owner.address && (
                    <p className="truncate">
                      <span className="text-outline">Dirección:</span> {owner.address}
                    </p>
                  )}
                </div>
              </div>

              {/* Quick contact: WhatsApp only (desktop PCs cannot place phone calls) */}
              {whatsappUrl(owner.phone) && (
              <div className="mt-3 flex gap-2 border-t border-surface-container-high/40 pt-3">
                  <a
                    href={whatsappUrl(owner.phone) ?? undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-surface-container-high/80 bg-surface-container-lowest px-2.5 py-1.5 text-xs font-semibold text-secondary hover:bg-surface-container-low transition-colors"
                  >
                    <span className="material-symbols-outlined text-[16px]">chat</span>
                    <span>WhatsApp</span>
                  </a>
              </div>
              )}
            </div>
          </div>
        </section>

        {/* Antecedentes y Alergias (S1 & S5 - Prominent highlight) */}
        <section className="rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[22px] text-primary">history_edu</span>
              <h2 className="font-headline-sm text-headline-sm font-bold text-on-surface">
                Alergias y Antecedentes Clínicos
              </h2>
            </div>
            {isVet && (
              <button
                type="button"
                onClick={() => setShowAddBackground(true)}
                className="text-xs font-bold text-primary hover:underline"
              >
                + Registrar nuevo
              </button>
            )}
          </div>

          {/* CRITICAL ALLERGIES BANNER (Highlighted in RED) */}
          {allergies.length > 0 ? (
            <div className="mb-4 rounded-xl border border-error/40 bg-error-container p-4 text-on-error-container shadow-xs">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-error text-on-error shadow-xs">
                  <span className="material-symbols-outlined text-[22px]">warning</span>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold uppercase tracking-wider text-error">
                      ALERGIAS REGISTRADAS ({allergies.length})
                    </h3>
                    <span className="rounded bg-error px-2 py-0.5 text-[11px] font-black uppercase tracking-wider text-on-error">
                      Precaución extrema
                    </span>
                  </div>
                  <div className="mt-2 space-y-2">
                    {allergies.map((allergy) => (
                      <div
                        key={allergy.id}
                        className="rounded-lg bg-surface-container-lowest/80 p-3 text-sm text-on-surface shadow-xs"
                      >
                        <p className="font-semibold text-error">{allergy.description}</p>
                        <p className="mt-1 text-xs text-on-surface-variant">
                          Registrado por Dra./Dr. {allergy.vet.name} ·{' '}
                          {parseDate(allergy.created_at).toLocaleDateString('es-ES', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="mb-4 flex items-center justify-between rounded-xl border border-surface-container-high/60 bg-surface-container-low/50 p-3.5 px-4 text-sm text-on-surface">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px] text-secondary">
                  verified_user
                </span>
                <span className="font-semibold">Sin alergias registradas</span>
                <span className="text-xs text-on-surface-variant">
                  • Protocolo farmacológico estándar aplicable
                </span>
              </div>
            </div>
          )}

          {/* Chronic Diseases and Other Background Entries */}
          {otherBackground.length > 0 && (
            <div className="mt-3">
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                Enfermedades crónicas y otros antecedentes ({otherBackground.length})
              </h4>
              <div className="grid gap-2 sm:grid-cols-2">
                {otherBackground.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between rounded-xl border border-surface-container-high/50 bg-surface-container-low/30 p-3 text-sm"
                  >
                    <div>
                      <span
                        className={`inline-block rounded-md px-2 py-0.5 text-[11px] font-bold ${
                          item.type === 'enfermedad_cronica'
                            ? 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200'
                            : 'bg-surface-container-high text-on-surface-variant'
                        }`}
                      >
                        {item.type_label}
                      </span>
                      <p className="mt-1.5 font-medium text-on-surface">{item.description}</p>
                    </div>
                    <p className="mt-2 text-[11px] text-on-surface-variant">
                      Dra./Dr. {item.vet.name} ·{' '}
                      {parseDate(item.created_at).toLocaleDateString('es-ES', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Tab Navigation */}
        <nav className="flex items-center gap-2 border-b border-surface-container-high/60 pb-1">
          <button
            type="button"
            onClick={() => setActiveTab('consultas')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-all ${
              activeTab === 'consultas'
                ? 'bg-primary-container text-on-primary shadow-xs'
                : 'bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">clinical_notes</span>
            <span>Consultas Clínicas</span>
            <span className="rounded-full bg-surface-container-high/80 px-2 py-0.5 text-xs">
              {consultations.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('peso')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-all ${
              activeTab === 'peso'
                ? 'bg-primary-container text-on-primary shadow-xs'
                : 'bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">show_chart</span>
            <span>Historial de Peso</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('tratamientos')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-all ${
              activeTab === 'tratamientos'
                ? 'bg-primary-container text-on-primary shadow-xs'
                : 'bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">prescriptions</span>
            <span>Tratamientos</span>
            <span className="rounded-full bg-surface-container-high/80 px-2 py-0.5 text-xs">
              {treatments.length}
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
            <span>Vacunas y Desparasitaciones</span>
            <span className="rounded-full bg-surface-container-high/80 px-2 py-0.5 text-xs">
              {vaccinations.length}
            </span>
            {vaccineAlerts.length > 0 && (
              <span className="h-2 w-2 rounded-full bg-error" />
            )}
          </button>
        </nav>

        {/* TAB 1: CONSULTAS CLÍNICAS */}
        {activeTab === 'consultas' && (
          <div className="space-y-6">
            {sortedConsultations.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-surface-container-high bg-surface-container-lowest p-12 text-center shadow-xs">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-container text-on-surface-variant">
                  <span className="material-symbols-outlined text-[32px]">folder_off</span>
                </div>
                <h3 className="mt-4 text-base font-bold text-on-surface">
                  El paciente no registra atenciones anteriores
                </h3>
                <p className="mt-1 text-sm text-on-surface-variant">
                  Cuando se registre una consulta clínica para {pet.name}, aparecerá aquí con sus notas y exámenes.
                </p>
                {!isPetBlocked && isVet && (
                  <button
                    type="button"
                    onClick={() => setShowNewConsultation(true)}
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-on-primary shadow-xs hover:bg-primary/90 transition-colors"
                  >
                    <span className="material-symbols-outlined text-[18px]">add</span>
                    <span>Registrar primera consulta</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {sortedConsultations.map((consultation) => {
                  const isOpen = consultation.status === 'abierta';
                  const isSelected = selectedConsultationId === consultation.id;
                  const consultTreatments = consultation.treatments || [];

                  return (
                    <article
                      key={consultation.id}
                      className={`overflow-hidden rounded-2xl border bg-surface-container-lowest shadow-xs transition-all ${
                        isSelected
                          ? 'border-primary ring-1 ring-primary/30'
                          : 'border-surface-container-high/60 hover:border-surface-container-high'
                      }`}
                    >
                      {/* Consultation Card Header */}
                      <div
                        className="flex flex-col justify-between gap-3 border-b border-surface-container-high/40 bg-surface-container-low/30 p-4 sm:flex-row sm:items-center cursor-pointer"
                        onClick={() =>
                          setSelectedConsultationId(
                            isSelected ? null : consultation.id
                          )
                        }
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={`flex h-9 w-9 items-center justify-center rounded-xl text-[18px] ${
                              isOpen
                                ? 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200'
                                : 'bg-surface-container text-on-surface-variant'
                            }`}
                          >
                            <span className="material-symbols-outlined">
                              {isOpen ? 'lock_open' : 'lock'}
                            </span>
                          </span>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-bold text-on-surface">
                                Consulta #{consultation.id}
                              </h3>
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                                  isOpen
                                    ? 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200'
                                    : 'bg-surface-container-high text-on-surface-variant'
                                }`}
                              >
                                {consultation.status_label}
                                {!isOpen && ' · Inalterable'}
                              </span>
                              {consultation.appointment_id && (
                                <span className="rounded-full bg-secondary-container px-2 py-0.5 text-[11px] font-semibold text-on-secondary-container">
                                  Cita #{consultation.appointment_id}
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 text-xs text-on-surface-variant">
                              Atendido por Dra./Dr. {consultation.vet.name} ·{' '}
                              {parseDate(consultation.created_at).toLocaleDateString('es-ES', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                              })}{' '}
                              a las{' '}
                              {parseDate(consultation.created_at).toLocaleTimeString('es-ES', {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </p>
                          </div>
                        </div>

                        {/* Top Action Buttons on the Card */}
                        <div
                          className="flex flex-wrap items-center gap-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {isVet && isOpen && consultation.can_edit && (
                            <>
                              <button
                                type="button"
                                onClick={() => setEditingConsultation(consultation)}
                                className="inline-flex items-center gap-1 rounded-lg bg-surface-container px-3 py-1.5 text-xs font-semibold text-on-surface hover:bg-surface-container-high transition-colors"
                              >
                                <span className="material-symbols-outlined text-[16px]">edit</span>
                                <span>Editar</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setClosingConsultation(consultation)}
                                className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-on-primary hover:bg-primary/90 transition-colors"
                              >
                                <span className="material-symbols-outlined text-[16px]">check</span>
                                <span>Cerrar consulta</span>
                              </button>
                            </>
                          )}
                          {isVet && isOpen && (
                            <button
                              type="button"
                              onClick={() => setPrescribeConsultation(consultation)}
                              className="inline-flex items-center gap-1 rounded-lg bg-primary-container px-2.5 py-1.5 text-xs font-bold text-on-primary hover:bg-primary transition-colors"
                            >
                              <span className="material-symbols-outlined text-[16px]">prescriptions</span>
                              <span>+ Tratamiento</span>
                            </button>
                          )}
                          {isVet && (
                            <>
                              <button
                                type="button"
                                onClick={() => setNoteConsultation(consultation)}
                                className="inline-flex items-center gap-1 rounded-lg bg-surface-container px-2.5 py-1.5 text-xs font-semibold text-primary hover:bg-primary/10 transition-colors"
                              >
                                <span className="material-symbols-outlined text-[16px]">add_comment</span>
                                <span>+ Nota</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setAttachmentConsultation(consultation)}
                                className="inline-flex items-center gap-1 rounded-lg bg-surface-container px-2.5 py-1.5 text-xs font-semibold text-secondary hover:bg-secondary/10 transition-colors"
                              >
                                <span className="material-symbols-outlined text-[16px]">attach_file</span>
                                <span>+ Adjunto</span>
                              </button>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Consultation Body */}
                      <div className="p-5 space-y-4">
                        {/* Motivo & Anamnesis */}
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <span className="text-xs font-semibold uppercase tracking-wider text-outline">
                              Motivo de consulta
                            </span>
                            <p className="mt-1 text-sm font-semibold text-on-surface">
                              {consultation.reason}
                            </p>
                          </div>
                          <div>
                            <span className="text-xs font-semibold uppercase tracking-wider text-outline">
                              Anamnesis
                            </span>
                            <p className="mt-1 text-sm text-on-surface">
                              {consultation.anamnesis || '—'}
                            </p>
                          </div>
                        </div>

                        {/* Physiological Constants Strip */}
                        <div className="rounded-xl border border-surface-container-high/60 bg-surface-container-low/30 p-3.5">
                          <span className="text-xs font-semibold uppercase tracking-wider text-outline">
                            Constantes fisiológicas
                          </span>
                          <div className="mt-2 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                            <div>
                              <span className="text-on-surface-variant">Peso (obligatorio):</span>
                              <div className="text-sm font-bold text-primary">
                                {consultation.weight} kg
                              </div>
                            </div>
                            <div>
                              <span className="text-on-surface-variant">Temperatura (obligatoria):</span>
                              <div className="text-sm font-bold text-on-surface">
                                {consultation.temperature} °C
                              </div>
                            </div>
                            <div>
                              <span className="text-on-surface-variant">Frecuencia cardiaca:</span>
                              <div className="text-sm font-semibold text-on-surface">
                                {consultation.heart_rate ? `${consultation.heart_rate} lpm` : '—'}
                              </div>
                            </div>
                            <div>
                              <span className="text-on-surface-variant">Frecuencia respiratoria:</span>
                              <div className="text-sm font-semibold text-on-surface">
                                {consultation.respiratory_rate
                                  ? `${consultation.respiratory_rate} rpm`
                                  : '—'}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Physical Exam & Diagnosis */}
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <span className="text-xs font-semibold uppercase tracking-wider text-outline">
                              Examen físico
                            </span>
                            <p className="mt-1 text-sm text-on-surface">
                              {consultation.physical_exam || '—'}
                            </p>
                          </div>
                          <div className="rounded-xl border border-primary/20 bg-primary/5 p-3.5">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                                Diagnóstico
                              </span>
                              {consultation.diagnosis_type_label && (
                                <span className="rounded bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                                  {consultation.diagnosis_type_label}
                                </span>
                              )}
                            </div>
                            <p className="mt-1.5 text-sm font-bold text-on-surface">
                              {consultation.diagnosis || 'Pendiente de diagnóstico'}
                            </p>
                          </div>
                        </div>

                        {/* Servicios realizados (UC-20 / S6) */}
                        <ConsultationServicesSection
                          consultation={consultation}
                          serviceOptions={serviceOptions}
                        />

                        {/* Treatments Prescribed in this Consultation (UC-11 / S2 / S7) */}
                        <div className="border-t border-surface-container-high/40 pt-4">
                          <div className="mb-2 flex items-center justify-between">
                            <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-on-surface">
                              <span className="material-symbols-outlined text-[16px] text-primary">
                                prescriptions
                              </span>
                              <span>Tratamientos prescritos ({consultTreatments.length})</span>
                            </h4>
                            {isVet && isOpen && (
                              <button
                                type="button"
                                onClick={() => setPrescribeConsultation(consultation)}
                                className="text-xs font-semibold text-primary hover:underline"
                              >
                                + Prescribir tratamiento
                              </button>
                            )}
                          </div>

                          {consultTreatments.length > 0 ? (
                            <div className="space-y-2">
                              {consultTreatments.map((treatment) => {
                                const treatmentNotes = (consultation.notes || []).filter(
                                  (note) => note.treatment_id === treatment.id
                                );

                                return (
                                  <div
                                    key={treatment.id}
                                    className="rounded-xl border border-surface-container-high/60 bg-surface-container-low/30 p-3 text-xs"
                                  >
                                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                                      <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                          <strong className="text-sm font-bold text-on-surface">
                                            {treatment.medication_name}
                                          </strong>
                                          <span className="font-semibold text-primary">
                                            {treatment.dose_mg} mg
                                            {treatment.dose_volume
                                              ? ` (${treatment.dose_volume} ${treatment.dose_volume_unit || 'ml'})`
                                              : ''}
                                          </span>
                                          <span className="rounded bg-surface-container-high px-2 py-0.5 text-[10px] text-on-surface-variant">
                                            Vía {treatment.route_label || treatment.route}
                                          </span>
                                          {treatment.is_manual && (
                                            <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900 dark:bg-amber-950 dark:text-amber-200">
                                              Fuera de catálogo
                                            </span>
                                          )}
                                          {treatment.allergy_confirmed && (
                                            <span className="rounded bg-error-container px-1.5 py-0.5 text-[10px] font-bold text-on-error-container">
                                              Alergia confirmada (RN-07)
                                            </span>
                                          )}
                                        </div>
                                        <p className="mt-1 text-on-surface-variant">
                                          {treatment.frequency} por {treatment.duration_days} días
                                          {treatment.instructions ? ` · ${treatment.instructions}` : ''}
                                        </p>
                                        <p className="mt-0.5 text-[11px] text-on-surface-variant/80">
                                          Prescrito por Dra./Dr. {treatment.vet.name}
                                        </p>
                                      </div>

                                      <div className="flex-shrink-0">
                                        <Link
                                          href={treatment.prescription_url}
                                          className="inline-flex items-center gap-1 rounded-lg bg-surface-container px-2.5 py-1.5 font-bold text-primary hover:bg-surface-container-high transition-colors"
                                        >
                                          <span className="material-symbols-outlined text-[15px]">print</span>
                                          <span>Ver receta</span>
                                        </Link>
                                      </div>
                                    </div>

                                    {treatmentNotes.length > 0 && (
                                      <div className="mt-3 border-t border-surface-container-high/40 pt-2.5 space-y-2">
                                        <h5 className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
                                          <span className="material-symbols-outlined text-[14px] text-primary">
                                            notes
                                          </span>
                                          <span>Notas de evolución ({treatmentNotes.length})</span>
                                        </h5>
                                        <div className="space-y-1.5">
                                          {treatmentNotes.map((note) => (
                                            <div
                                              key={note.id}
                                              className={`rounded-lg border p-2.5 text-xs ${
                                                note.type === 'aclaratoria'
                                                  ? 'border-amber-300/60 bg-amber-50/60 text-amber-950 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-100'
                                                  : 'border-surface-container-high/50 bg-surface-container-low/50 text-on-surface'
                                              }`}
                                            >
                                              <div className="flex items-center justify-between">
                                                <div className="flex flex-wrap items-center gap-1.5">
                                                  <span
                                                    className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                                      note.type === 'aclaratoria'
                                                        ? 'bg-amber-200 text-amber-900 dark:bg-amber-900 dark:text-amber-100'
                                                        : 'bg-primary/10 text-primary'
                                                    }`}
                                                  >
                                                    {note.type_label}
                                                  </span>
                                                  {note.treatment_label && (
                                                    <span className="rounded bg-surface-container-high px-1.5 py-0.5 text-[10px] font-semibold text-on-surface-variant">
                                                      {note.treatment_label}
                                                    </span>
                                                  )}
                                                </div>
                                                <span className="text-[11px] text-on-surface-variant">
                                                  Dra./Dr. {note.vet.name} ·{' '}
                                                  {parseDate(note.created_at).toLocaleDateString('es-ES')}{' '}
                                                  {parseDate(note.created_at).toLocaleTimeString('es-ES', {
                                                    hour: '2-digit',
                                                    minute: '2-digit',
                                                  })}
                                                </span>
                                              </div>
                                              <p className="mt-1.5 text-sm">{note.body}</p>
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          ) : (
                            <p className="text-xs text-on-surface-variant italic">
                              No registra tratamientos indicados en esta consulta.
                            </p>
                          )}
                        </div>

                        {/* Evolution Notes Section (UC-10 / S4) */}
                        <div className="border-t border-surface-container-high/40 pt-4">
                          <div className="mb-2 flex items-center justify-between">
                            <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-on-surface">
                              <span className="material-symbols-outlined text-[16px] text-primary">
                                notes
                              </span>
                              <span>Notas de evolución y aclaratorias ({consultation.notes?.length || 0})</span>
                            </h4>
                            {isVet && (
                              <button
                                type="button"
                                onClick={() => setNoteConsultation(consultation)}
                                className="text-xs font-semibold text-primary hover:underline"
                              >
                                + Agregar nota
                              </button>
                            )}
                          </div>

                          {consultation.notes && consultation.notes.length > 0 ? (
                            <div className="space-y-2">
                              {consultation.notes.map((note) => (
                                <div
                                  key={note.id}
                                  className={`rounded-xl border p-3 text-xs ${
                                    note.type === 'aclaratoria'
                                      ? 'border-amber-300/60 bg-amber-50/60 text-amber-950 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-100'
                                      : 'border-surface-container-high/60 bg-surface-container-low/40 text-on-surface'
                                  }`}
                                >
                                  <div className="flex items-center justify-between">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <span
                                        className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                          note.type === 'aclaratoria'
                                            ? 'bg-amber-200 text-amber-900 dark:bg-amber-900 dark:text-amber-100'
                                            : 'bg-primary/10 text-primary'
                                        }`}
                                      >
                                        {note.type_label}
                                      </span>
                                      {note.treatment_label && (
                                        <span className="rounded bg-surface-container-high px-1.5 py-0.5 text-[10px] font-semibold text-on-surface-variant">
                                          {note.treatment_label}
                                        </span>
                                      )}
                                    </div>
                                    <span className="text-[11px] text-on-surface-variant">
                                      Dra./Dr. {note.vet.name} ·{' '}
                                      {parseDate(note.created_at).toLocaleDateString('es-ES')}{' '}
                                      {parseDate(note.created_at).toLocaleTimeString('es-ES', {
                                        hour: '2-digit',
                                        minute: '2-digit',
                                      })}
                                    </span>
                                  </div>
                                  <p className="mt-2 text-sm">{note.body}</p>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="text-xs text-on-surface-variant italic">
                              No registra notas de evolución asociadas a esta consulta.
                            </p>
                          )}
                        </div>

                        {/* Attachments Section (UC-26 / S6) */}
                        <div className="border-t border-surface-container-high/40 pt-4">
                          <div className="mb-2 flex items-center justify-between">
                            <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-on-surface">
                              <span className="material-symbols-outlined text-[16px] text-secondary">
                                attach_file
                              </span>
                              <span>Estudios y exámenes complementarios ({consultation.attachments?.length || 0})</span>
                            </h4>
                            {isVet && (
                              <button
                                type="button"
                                onClick={() => setAttachmentConsultation(consultation)}
                                className="text-xs font-semibold text-secondary hover:underline"
                              >
                                + Adjuntar estudio
                              </button>
                            )}
                          </div>

                          {consultation.attachments && consultation.attachments.length > 0 ? (
                            <div className="grid gap-2 sm:grid-cols-2">
                              {consultation.attachments.map((attachment) => (
                                <div
                                  key={attachment.id}
                                  className="flex items-center justify-between rounded-xl border border-surface-container-high/60 bg-surface-container-low/30 p-3 text-xs"
                                >
                                  <div className="min-w-0 flex-1 pr-2">
                                    <div className="flex items-center gap-1.5">
                                      <span className="rounded bg-secondary-container px-1.5 py-0.5 text-[10px] font-bold text-on-secondary-container">
                                        {attachment.study_type_label}
                                      </span>
                                      <span className="truncate font-semibold text-on-surface" title={attachment.original_name}>
                                        {attachment.original_name}
                                      </span>
                                    </div>
                                    <p className="mt-1 text-[11px] text-on-surface-variant">
                                      {formatFileSize(attachment.size)} · Dra./Dr. {attachment.vet.name} ·{' '}
                                      {parseDate(attachment.created_at).toLocaleDateString('es-ES')}
                                    </p>
                                  </div>

                                  <div className="flex items-center gap-1.5">
                                    <a
                                      href={attachment.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 rounded-lg bg-surface-container px-2.5 py-1.5 font-semibold text-primary hover:bg-surface-container-high transition-colors"
                                      title="Ver / Descargar archivo"
                                    >
                                      <span className="material-symbols-outlined text-[16px]">visibility</span>
                                      <span>Ver</span>
                                    </a>
                                    {isVet && (
                                      <button
                                        type="button"
                                        onClick={() => setVoidingAttachment(attachment)}
                                        className="rounded-lg p-1.5 text-error hover:bg-error-container hover:text-on-error-container transition-colors"
                                        title="Anular adjunto"
                                      >
                                        <span className="material-symbols-outlined text-[16px]">delete</span>
                                      </button>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="text-xs text-on-surface-variant italic">
                              No hay exámenes ni estudios adjuntos a esta consulta.
                            </p>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: HISTORIAL DE PESO (UC-29 / S7) */}
        {activeTab === 'peso' && (
          <div className="rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-6 shadow-xs space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <h2 className="font-headline-md text-headline-md text-on-surface">
                  Evolución del Peso
                </h2>
                <p className="mt-1 text-xs text-on-surface-variant">
                  Historial de pesos registrados en cada consulta clínica (RN-09).
                </p>
              </div>

              {/* Date Filters */}
              <div className="flex flex-wrap items-end gap-2">
                <label className="text-xs font-semibold text-on-surface-variant">
                  Desde
                  <input
                    type="date"
                    value={weightFrom}
                    onChange={(e) => setWeightFrom(e.target.value)}
                    className="mt-1 block rounded-lg bg-surface-container-low px-2.5 py-1.5 text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </label>
                <label className="text-xs font-semibold text-on-surface-variant">
                  Hasta
                  <input
                    type="date"
                    value={weightTo}
                    onChange={(e) => setWeightTo(e.target.value)}
                    className="mt-1 block rounded-lg bg-surface-container-low px-2.5 py-1.5 text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => fetchWeightHistory(weightFrom, weightTo)}
                  className="rounded-lg bg-primary px-3 py-2 text-xs font-bold text-on-primary shadow-xs hover:bg-primary/90 transition-colors"
                >
                  Filtrar
                </button>
                {(weightFrom || weightTo) && (
                  <button
                    type="button"
                    onClick={() => {
                      setWeightFrom('');
                      setWeightTo('');
                      fetchWeightHistory('', '');
                    }}
                    className="rounded-lg bg-surface-container px-2.5 py-2 text-xs font-semibold text-on-surface-variant hover:bg-surface-container-high transition-colors"
                  >
                    Limpiar
                  </button>
                )}
              </div>
            </div>

            {/* Backend message alert when present */}
            {weightMessage && (
              <div className="flex items-center gap-3 rounded-xl border border-secondary/30 bg-secondary-container/50 p-4 text-on-secondary-container">
                <span className="material-symbols-outlined text-[20px] text-secondary">info</span>
                <span className="text-sm font-semibold">{weightMessage}</span>
              </div>
            )}

            {weightLoading ? (
              <div className="flex items-center justify-center p-12 text-sm text-on-surface-variant">
                <span className="material-symbols-outlined mr-2 animate-spin text-[20px]">
                  progress_activity
                </span>
                <span>Cargando historial de peso...</span>
              </div>
            ) : weightPoints.length === 0 ? (
              <div className="rounded-xl bg-surface-container-low/40 p-10 text-center text-sm text-on-surface-variant">
                No hay registros de peso para los criterios seleccionados.
              </div>
            ) : (
              <div className="space-y-6">
                {/* SVG Chart when at least 2 points */}
                {weightPoints.length >= 2 && <WeightChart points={weightPoints} />}

                {/* Weight Evolution Table */}
                <div className="overflow-hidden rounded-xl border border-surface-container-high/60 bg-surface-container-lowest">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-surface-container-low text-xs font-semibold uppercase text-on-surface-variant">
                        <tr>
                          <th className="p-4">Fecha</th>
                          <th className="p-4">Peso</th>
                          <th className="p-4">Variación respecto a consulta anterior</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-surface-container-high/30">
                        {weightPoints.map((point, index) => {
                          const variation = point.variation;
                          let variationBadge = null;

                          if (variation === null || variation === undefined) {
                            variationBadge = (
                              <span className="text-xs text-on-surface-variant">—</span>
                            );
                          } else if (variation > 0) {
                            variationBadge = (
                              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900 dark:bg-amber-950 dark:text-amber-200">
                                <span>↑</span>
                                <span>+{variation.toFixed(2)} kg</span>
                              </span>
                            );
                          } else if (variation < 0) {
                            variationBadge = (
                              <span className="inline-flex items-center gap-1 rounded-full bg-secondary-container px-2.5 py-0.5 text-xs font-bold text-on-secondary-container">
                                <span>↓</span>
                                <span>{variation.toFixed(2)} kg</span>
                              </span>
                            );
                          } else {
                            variationBadge = (
                              <span className="rounded-full bg-surface-container-high px-2.5 py-0.5 text-xs font-semibold text-on-surface-variant">
                                0.00 kg
                              </span>
                            );
                          }

                          return (
                            <tr key={`${point.date}-${index}`} className="hover:bg-surface-container-low/40">
                              <td className="p-4 font-medium text-on-surface">
                                {parseDate(point.date).toLocaleDateString('es-ES', {
                                  day: '2-digit',
                                  month: 'short',
                                  year: 'numeric',
                                })}
                              </td>
                              <td className="p-4 font-bold text-primary">
                                {point.weight.toFixed(2)} kg
                              </td>
                              <td className="p-4">{variationBadge}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: TRATAMIENTOS (UC-08 / UC-11 / S7 - Real section) */}
        {activeTab === 'tratamientos' && (
          <div className="rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-6 shadow-xs space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-headline-md text-headline-md text-on-surface">
                  Historial de Tratamientos Prescritos
                </h2>
                <p className="mt-1 text-xs text-on-surface-variant">
                  Registro completo de prescripciones y tratamientos farmacológicos del paciente en orden cronológico.
                </p>
              </div>

              <span className="rounded-xl bg-surface-container-low px-3 py-1.5 text-xs font-semibold text-on-surface-variant">
                {treatments.length} {treatments.length === 1 ? 'tratamiento' : 'tratamientos'}
              </span>
            </div>

            {treatments.length === 0 ? (
              <div className="rounded-xl border border-dashed border-surface-container-high bg-surface-container-low/20 p-12 text-center">
                <span className="material-symbols-outlined text-[36px] text-on-surface-variant/60">
                  prescriptions
                </span>
                <p className="mt-2 text-sm font-semibold text-on-surface-variant">
                  El paciente no tiene tratamientos prescritos.
                </p>
                <p className="mt-1 text-xs text-on-surface-variant/80">
                  Los tratamientos se prescriben desde las consultas clínicas abiertas (UC-11).
                </p>
              </div>
            ) : (
              <div className="overflow-hidden rounded-xl border border-surface-container-high/60">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-surface-container-low text-xs font-semibold uppercase text-on-surface-variant">
                      <tr>
                        <th className="p-4">Fecha</th>
                        <th className="p-4">Consulta</th>
                        <th className="p-4">Medicamento</th>
                        <th className="p-4">Dosis y Vía</th>
                        <th className="p-4">Frecuencia y Duración</th>
                        <th className="p-4">Médico</th>
                        <th className="p-4 text-right">Receta</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-surface-container-high/30">
                      {treatments.map((t) => (
                        <tr key={t.id} className="hover:bg-surface-container-low/40 transition-colors">
                          <td className="p-4 text-xs font-medium text-on-surface whitespace-nowrap">
                            {parseDate(t.created_at).toLocaleDateString('es-ES', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </td>
                          <td className="p-4 text-xs font-semibold text-primary whitespace-nowrap">
                            #{t.consultation_id}
                          </td>
                          <td className="p-4">
                            <strong className="text-on-surface">{t.medication_name}</strong>
                            {t.active_ingredient && (
                              <div className="text-xs text-on-surface-variant">
                                {t.active_ingredient}
                              </div>
                            )}
                            <div className="mt-0.5 flex flex-wrap gap-1">
                              {t.is_manual && (
                                <span className="rounded bg-amber-100 px-1.5 py-0.2 text-[10px] font-semibold text-amber-900 dark:bg-amber-950 dark:text-amber-200">
                                  Fuera de catálogo
                                </span>
                              )}
                              {t.allergy_confirmed && (
                                <span className="rounded bg-error-container px-1.5 py-0.2 text-[10px] font-bold text-on-error-container">
                                  Alergia confirmada
                                </span>
                              )}
                            </div>
                            {(() => {
                              const tConsult = consultations.find(
                                (c) => c.id === t.consultation_id
                              );
                              const tNotes = (tConsult?.notes || []).filter(
                                (n) => n.treatment_id === t.id
                              );
                              if (tNotes.length === 0) return null;
                              return (
                                <div className="mt-2 space-y-1">
                                  <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">
                                    <span className="material-symbols-outlined text-[13px] text-primary">
                                      notes
                                    </span>
                                    <span>Notas de evolución ({tNotes.length})</span>
                                  </div>
                                  <div className="space-y-1">
                                    {tNotes.map((n) => (
                                      <div
                                        key={n.id}
                                        className="rounded border border-surface-container-high/40 bg-surface-container-low/60 p-1.5 text-xs text-on-surface"
                                      >
                                        <div className="flex items-center justify-between text-[10px] text-on-surface-variant">
                                          <span className="font-semibold text-primary">
                                            {n.type_label}
                                          </span>
                                          <span>
                                            Dra./Dr. {n.vet.name} ·{' '}
                                            {parseDate(n.created_at).toLocaleDateString('es-ES')}
                                          </span>
                                        </div>
                                        <p className="mt-0.5 text-xs">{n.body}</p>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              );
                            })()}
                          </td>
                          <td className="p-4 text-xs">
                            <span className="font-bold text-primary">
                              {t.dose_mg} mg
                              {t.dose_volume
                                ? ` (${t.dose_volume} ${t.dose_volume_unit || 'ml'})`
                                : ''}
                            </span>
                            <div className="text-on-surface-variant">
                              Vía {t.route_label || t.route}
                            </div>
                          </td>
                          <td className="p-4 text-xs text-on-surface-variant">
                            <div>{t.frequency}</div>
                            <div className="text-on-surface font-medium">{t.duration_days} días</div>
                          </td>
                          <td className="p-4 text-xs text-on-surface whitespace-nowrap">
                            Dra./Dr. {t.vet.name}
                          </td>
                          <td className="p-4 text-right whitespace-nowrap">
                            <Link
                              href={t.prescription_url}
                              className="inline-flex items-center gap-1 rounded-lg bg-surface-container px-2.5 py-1.5 text-xs font-bold text-primary hover:bg-surface-container-high transition-colors"
                            >
                              <span className="material-symbols-outlined text-[15px]">print</span>
                              <span>Ver receta</span>
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: VACUNACIÓN Y DESPARASITACIONES (Fase 5: UC-15..17 / S2..S4) */}
        {activeTab === 'vacunas' && (
          <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-headline-md text-headline-md text-on-surface">
                  Plan Vacunal y Antiparasitario
                </h3>
                <p className="text-xs text-on-surface-variant">
                  Historial cronológico de inmunizaciones, antiparasitarios y fechas de refuerzo calculadas (UC-15 / RN-06).
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={vaccinationCardUrl || `/mascotas/${pet.id}/carnet-vacunas`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-surface-container px-3.5 py-2 text-xs font-semibold text-on-surface hover:bg-surface-container-high transition-colors"
                >
                  <span className="material-symbols-outlined text-[16px]">badge</span>
                  <span>Carnet de vacunación</span>
                </a>

                {isVet && !isPetBlocked && (
                  <button
                    type="button"
                    onClick={() => setShowApplyVaccine(true)}
                    className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-on-primary shadow-xs hover:bg-primary/90 transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">add</span>
                    <span>Registrar vacuna</span>
                  </button>
                )}
              </div>
            </div>

            {vaccinations.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-surface-container-high bg-surface-container-lowest p-12 text-center shadow-xs">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-container text-on-surface-variant">
                  <span className="material-symbols-outlined text-[32px]">vaccines</span>
                </div>
                <h4 className="mt-4 text-base font-bold text-on-surface">
                  El paciente no registra vacunas aplicadas
                </h4>
                <p className="mt-1 text-xs text-on-surface-variant">
                  Registra la primera aplicación de biológicos o antiparasitarios para iniciar el esquema preventivo.
                </p>
                {isVet && !isPetBlocked && (
                  <button
                    type="button"
                    onClick={() => setShowApplyVaccine(true)}
                    className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-on-primary hover:bg-primary/90 transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">add</span>
                    <span>Registrar primera vacuna</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="overflow-hidden rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-surface-container-low text-xs font-semibold uppercase text-on-surface-variant">
                      <tr>
                        <th className="p-4">Fecha</th>
                        <th className="p-4">Biológico / Vacuna</th>
                        <th className="p-4">Tipo</th>
                        <th className="p-4">Dosis</th>
                        <th className="p-4">Lote</th>
                        <th className="p-4">Próximo Refuerzo</th>
                        <th className="p-4">Médico</th>
                        <th className="p-4">Observaciones</th>
                        <th className="p-4 text-right">Acción</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-surface-container-high/30">
                      {vaccinations.map((vac) => (
                        <tr
                          key={vac.id}
                          className="hover:bg-surface-container-low/40 transition-colors"
                        >
                          <td className="p-4 text-xs font-semibold text-on-surface">
                            {vac.applied_at
                              ? parseDate(vac.applied_at).toLocaleDateString('es-ES', {
                                  day: '2-digit',
                                  month: 'short',
                                  year: 'numeric',
                                })
                              : '—'}
                          </td>

                          <td className="p-4 font-bold text-on-surface">
                            {vac.vaccine?.name || 'Vacuna'}
                          </td>

                          <td className="p-4 text-xs text-on-surface-variant">
                            <span className="rounded-md bg-surface-container px-2 py-0.5 font-medium">
                              {vac.vaccine?.product_type_label || (vac.vaccine?.product_type === 'vacuna' ? 'Vacuna' : 'Antiparasitario')}
                            </span>
                          </td>

                          <td className="p-4 text-xs font-semibold text-primary">
                            Dosis #{vac.dose_number}
                          </td>

                          <td className="p-4 font-mono text-xs text-on-surface-variant">
                            {vac.lot_number}
                          </td>

                          <td className="p-4 text-xs">
                            {vac.scheme_complete ? (
                              <span className="inline-block rounded-md bg-secondary-container px-2 py-0.5 font-bold text-on-secondary-container">
                                Esquema completo
                              </span>
                            ) : vac.next_dose_date ? (
                              <span className="font-semibold text-primary">
                                {parseDate(vac.next_dose_date).toLocaleDateString('es-ES', {
                                  day: '2-digit',
                                  month: 'short',
                                  year: 'numeric',
                                })}
                              </span>
                            ) : (
                              <span className="text-on-surface-variant">Sin fecha</span>
                            )}
                          </td>

                          <td className="p-4 text-xs text-on-surface">
                            {vac.vet?.name || 'Veterinario'}
                          </td>

                          <td className="p-4 text-xs text-on-surface-variant max-w-xs truncate">
                            {vac.notes || '—'}
                          </td>

                          <td className="p-4 text-right">
                            <Link
                              href={vac.certificate_url || `/vacunas/${vac.id}/certificado`}
                              className="inline-flex items-center gap-1 rounded-lg bg-surface-container px-2.5 py-1.5 text-xs font-bold text-primary hover:bg-surface-container-high transition-colors"
                            >
                              <span className="material-symbols-outlined text-[15px]">verified</span>
                              <span>Certificado</span>
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* MODAL 1: NUEVA CONSULTA (S2) */}
      {showNewConsultation && (
        <ConsultationModal
          title="Nueva Consulta Clínica"
          pet={pet}
          appointmentId={appointment?.id ?? null}
          initialReason={appointment?.reason ?? ''}
          diagnosisTypes={diagnosisTypes}
          onClose={() => setShowNewConsultation(false)}
        />
      )}

      {/* MODAL 2: EDITAR CONSULTA (S3) */}
      {editingConsultation && (
        <ConsultationModal
          title={`Editar Consulta #${editingConsultation.id}`}
          pet={pet}
          consultation={editingConsultation}
          diagnosisTypes={diagnosisTypes}
          onClose={() => setEditingConsultation(null)}
        />
      )}

      {/* MODAL 3: CERRAR CONSULTA (S3) */}
      {closingConsultation && (
        <CloseConsultationModal
          consultation={closingConsultation}
          onClose={() => setClosingConsultation(null)}
        />
      )}

      {/* MODAL 4: AGREGAR NOTA (S4) */}
      {noteConsultation && (
        <AddNoteModal
          consultation={noteConsultation}
          noteTypes={noteTypes}
          onClose={() => setNoteConsultation(null)}
        />
      )}

      {/* MODAL 5: ADJUNTAR ARCHIVO (S6) */}
      {attachmentConsultation && (
        <AddAttachmentModal
          consultation={attachmentConsultation}
          studyTypes={studyTypes}
          onClose={() => setAttachmentConsultation(null)}
        />
      )}

      {/* MODAL 6: ANULAR ADJUNTO (S6) */}
      {voidingAttachment && (
        <VoidAttachmentModal
          attachment={voidingAttachment}
          onClose={() => setVoidingAttachment(null)}
        />
      )}

      {/* MODAL 7: REGISTRAR ANTECEDENTE (S5) */}
      {showAddBackground && (
        <AddBackgroundModal
          pet={pet}
          backgroundTypes={backgroundTypes}
          onClose={() => setShowAddBackground(false)}
        />
      )}

      {/* MODAL 8: PRESCRIBIR TRATAMIENTO (Fase 4: UC-11..13 / S2..S5) */}
      {prescribeConsultation && (
        <PrescribeTreatmentModal
          consultation={prescribeConsultation}
          pet={pet}
          backgroundAllergies={allergies}
          medications={activeMedications}
          routes={safeRoutes}
          onClose={() => setPrescribeConsultation(null)}
        />
      )}

      {/* MODAL 9: REGISTRAR VACUNA (Fase 5: UC-15..16 / S2..S4) */}
      {showApplyVaccine && (
        <ApplyVaccineModal
          pet={pet}
          vaccines={vaccines}
          consultations={consultations}
          onClose={() => setShowApplyVaccine(false)}
        />
      )}
    </SecurityLayout>
  );
}

// ---------------------------------------------------------------------------
// SUBCOMPONENTS & MODALS
// ---------------------------------------------------------------------------

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// Weight Inline SVG Chart
function WeightChart({ points }: { points: WeightPoint[] }) {
  const gradientId = useId();
  if (points.length < 2) return null;

  const weights = points.map((p) => p.weight);
  const minWeight = Math.max(0, Math.floor(Math.min(...weights) - 1));
  const maxWeight = Math.ceil(Math.max(...weights) + 1);
  const range = maxWeight - minWeight || 1;

  const width = 640;
  const height = 220;
  const padX = 40;
  const padY = 30;

  const coords = points.map((p, i) => {
    const x = padX + (i / (points.length - 1)) * (width - 2 * padX);
    const y = height - padY - ((p.weight - minWeight) / range) * (height - 2 * padY);
    return { x, y, point: p };
  });

  const pathD = coords.reduce(
    (acc, curr, idx) => `${acc} ${idx === 0 ? 'M' : 'L'} ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`,
    ''
  );

  const areaD = `${pathD} L ${coords[coords.length - 1].x.toFixed(1)} ${(height - padY).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(height - padY).toFixed(1)} Z`;

  return (
    <div className="rounded-xl border border-surface-container-high/60 bg-surface-container-low/20 p-4">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto max-h-64 overflow-visible">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#005c55" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#005c55" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Horizontal grid lines */}
        {[0, 0.5, 1].map((ratio) => {
          const y = height - padY - ratio * (height - 2 * padY);
          const val = (minWeight + ratio * range).toFixed(1);
          return (
            <g key={ratio}>
              <line
                x1={padX}
                y1={y}
                x2={width - padX}
                y2={y}
                stroke="currentColor"
                strokeDasharray="4 4"
                className="text-surface-container-high"
              />
              <text
                x={padX - 8}
                y={y + 3}
                textAnchor="end"
                className="fill-on-surface-variant text-[10px]"
              >
                {val} kg
              </text>
            </g>
          );
        })}

        {/* Gradient Area under line */}
        <path d={areaD} fill={`url(#${gradientId})`} />

        {/* Line */}
        <path d={pathD} fill="none" stroke="#005c55" strokeWidth="2.5" />

        {/* Points and Labels */}
        {coords.map((c, i) => (
          <g key={i}>
            <circle
              cx={c.x}
              cy={c.y}
              r="4.5"
              fill="#005c55"
              stroke="#ffffff"
              strokeWidth="2"
            />
            {/* Value above */}
            <text
              x={c.x}
              y={c.y - 8}
              textAnchor="middle"
              className="fill-on-surface text-[10px] font-bold"
            >
              {c.point.weight} kg
            </text>
            {/* Date below */}
            <text
              x={c.x}
              y={height - padY + 16}
              textAnchor="middle"
              className="fill-on-surface-variant text-[9px]"
            >
              {parseDate(c.point.date).toLocaleDateString('es-ES', {
                day: '2-digit',
                month: 'short',
              })}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

// ---------------------------------------------------------------------------
// MODAL: PRESCRIBIR TRATAMIENTO (Fase 4: UC-11, UC-12, UC-13 / S2, S3, S4, S5)
// ---------------------------------------------------------------------------

function PrescribeTreatmentModal({
  consultation,
  pet,
  backgroundAllergies,
  medications,
  routes,
  onClose,
}: {
  consultation: Consultation;
  pet: Pet & { current_weight: number | null };
  backgroundAllergies: BackgroundEntry[];
  medications: Medication[];
  routes: Option[];
  onClose: () => void;
}) {
  const [mode, setMode] = useState<'catalog' | 'manual'>('catalog');
  const [selectedMedId, setSelectedMedId] = useState<string>('');
  const [doseInfo, setDoseInfo] = useState<DoseCalculationResult | null>(null);
  const [loadingDose, setLoadingDose] = useState(false);
  const [clientError, setClientError] = useState<string | null>(null);

  const form = useForm({
    medication_id: '' as string | number,
    medication_name: '',
    dose_mg: '',
    dose_volume: '',
    route: routes[0]?.value || 'oral',
    frequency: 'Cada 12 horas',
    duration_days: '7',
    instructions: '',
    allergy_confirmed: false,
  });

  // Client-side allergy check helper (case and accent insensitive)
  const checkAllergyMatch = (term: string): string[] => {
    if (!term.trim()) return [];
    const normalized = term
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

    return backgroundAllergies
      .filter((a) => {
        const desc = a.description
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '');
        return desc.includes(normalized) || normalized.includes(desc);
      })
      .map((a) => a.description);
  };

  const manualMatches =
    mode === 'manual'
      ? checkAllergyMatch(form.data.medication_name)
      : [];

  const hasAllergyWarning =
    mode === 'catalog'
      ? Boolean(doseInfo?.allergy?.matched)
      : manualMatches.length > 0;

  const allergyList =
    mode === 'catalog'
      ? doseInfo?.allergy?.allergies || []
      : manualMatches;

  const handleMedicationChange = async (medId: string) => {
    setSelectedMedId(medId);
    setDoseInfo(null);
    setClientError(null);
    form.setData((prev) => ({
      ...prev,
      medication_id: medId ? Number(medId) : '',
      dose_mg: '',
      dose_volume: '',
      allergy_confirmed: false,
    }));

    if (!medId) return;

    setLoadingDose(true);
    try {
      const res = await fetch(
        `/consultas/${consultation.id}/dosis?medication_id=${encodeURIComponent(medId)}`,
        { headers: { Accept: 'application/json' } }
      );
      if (res.ok) {
        const data: DoseCalculationResult = await res.json();
        setDoseInfo(data);
        if (data.min_mg !== null && data.min_mg !== undefined) {
          form.setData((prev) => ({
            ...prev,
            medication_id: Number(medId),
            dose_mg: String(data.min_mg),
            dose_volume: data.min_volume !== null && data.min_volume !== undefined ? String(data.min_volume) : '',
          }));
        }
      }
    } catch {
      // Gracefully handled
    } finally {
      setLoadingDose(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setClientError(null);

    if (mode === 'catalog' && !form.data.medication_id) {
      setClientError('Selecciona un medicamento del catálogo.');
      return;
    }

    if (mode === 'manual' && !form.data.medication_name.trim()) {
      setClientError('Ingresa el nombre del medicamento fuera de catálogo.');
      return;
    }

    const dose = parseFloat(form.data.dose_mg);
    if (isNaN(dose) || dose <= 0) {
      setClientError('La dosis en mg debe ser un número positivo mayor a 0.');
      return;
    }

    const days = parseInt(form.data.duration_days, 10);
    if (isNaN(days) || days < 1) {
      setClientError('La duración del tratamiento debe ser de al menos 1 día.');
      return;
    }

    if (hasAllergyWarning && !form.data.allergy_confirmed) {
      setClientError(
        'El paciente tiene una alergia registrada a este medicamento. Debes marcar la confirmación explícita para continuar (RN-07).'
      );
      return;
    }

    form.transform((data) => ({
      ...data,
      medication_id: mode === 'catalog' ? Number(data.medication_id) : null,
      medication_name: mode === 'manual' ? data.medication_name : undefined,
      dose_mg: Number(data.dose_mg),
      dose_volume: data.dose_volume ? Number(data.dose_volume) : null,
      duration_days: Number(data.duration_days),
      allergy_confirmed: hasAllergyWarning ? Boolean(data.allergy_confirmed) : undefined,
    }));
    form.post(`/consultas/${consultation.id}/tratamientos`, {
      onSuccess: onClose,
    });
  };

  return (
    <Modal title="Prescribir Tratamiento Médico" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Mode Selector: Catálogo vs Fuera de catálogo */}
        <div className="flex rounded-xl bg-surface-container-low p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setMode('catalog');
              setClientError(null);
            }}
            className={`flex-1 rounded-lg py-2 transition-all cursor-pointer ${
              mode === 'catalog'
                ? 'bg-primary text-on-primary shadow-xs font-bold'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Medicamento de Catálogo (con cálculo de dosis)
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('manual');
              setDoseInfo(null);
              setClientError(null);
            }}
            className={`flex-1 rounded-lg py-2 transition-all cursor-pointer ${
              mode === 'manual'
                ? 'bg-primary text-on-primary shadow-xs font-bold'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Fuera de Catálogo (Manual)
          </button>
        </div>

        {/* CATALOG MODE */}
        {mode === 'catalog' && (
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-semibold text-on-surface">
                Medicamento del catálogo <span className="text-error">*</span>
                <select
                  value={selectedMedId}
                  onChange={(e) => handleMedicationChange(e.target.value)}
                  className={inputClass}
                >
                  <option value="">Selecciona un fármaco...</option>
                  {medications.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.active_ingredient}{' '}
                      {m.commercial_name ? `(${m.commercial_name})` : ''} — {m.presentation} (
                      {m.concentration} {m.concentration_unit_label || m.concentration_unit})
                    </option>
                  ))}
                </select>
              </label>
              {form.errors.medication_id && (
                <span className="mt-1 block text-xs font-medium text-error">
                  {form.errors.medication_id}
                </span>
              )}
            </div>

            {loadingDose && (
              <div className="flex items-center gap-2 rounded-xl bg-surface-container-low p-3 text-xs text-on-surface-variant">
                <span className="material-symbols-outlined animate-spin text-[16px]">
                  progress_activity
                </span>
                <span>Calculando dosis según el peso registrado ({consultation.weight} kg)...</span>
              </div>
            )}

            {/* Dose Calculation Box (UC-12 / S4) */}
            {doseInfo && !loadingDose && (
              <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-primary">
                    Dosis Calculada según Peso ({doseInfo.weight ? `${doseInfo.weight} kg` : `${consultation.weight} kg`})
                  </span>
                  <span className="text-[11px] text-on-surface-variant">UC-12 / RN-09</span>
                </div>

                {doseInfo.message && (
                  <p className="text-xs text-error font-semibold">{doseInfo.message}</p>
                )}

                {doseInfo.min_mg !== null && (
                  <div className="grid gap-2 sm:grid-cols-2 pt-1 text-xs">
                    <div className="rounded-lg bg-surface-container-lowest/80 p-2.5 shadow-xs">
                      <span className="text-on-surface-variant">Rango terapéutico sugerido:</span>
                      <p className="text-sm font-bold text-primary">
                        {doseInfo.min_mg === doseInfo.max_mg
                          ? `${doseInfo.min_mg} mg`
                          : `${doseInfo.min_mg} – ${doseInfo.max_mg} mg`}
                      </p>
                    </div>

                    {doseInfo.min_volume !== null && (
                      <div className="rounded-lg bg-surface-container-lowest/80 p-2.5 shadow-xs">
                        <span className="text-on-surface-variant">Volumen sugerido ({doseInfo.volume_unit}):</span>
                        <p className="text-sm font-bold text-secondary">
                          {doseInfo.min_volume === doseInfo.max_volume
                            ? `${doseInfo.min_volume} ${doseInfo.volume_unit}`
                            : `${doseInfo.min_volume} – ${doseInfo.max_volume} ${doseInfo.volume_unit}`}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {doseInfo.min_mg !== null && (
                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        form.setData((prev) => ({
                          ...prev,
                          dose_mg: String(doseInfo.min_mg),
                          dose_volume: doseInfo.min_volume ? String(doseInfo.min_volume) : '',
                        }));
                      }}
                      className="rounded bg-surface-container px-2 py-1 text-[11px] font-semibold text-primary hover:bg-surface-container-high transition-colors"
                    >
                      Aplicar mínima ({doseInfo.min_mg} mg)
                    </button>
                    {doseInfo.min_mg !== doseInfo.max_mg && doseInfo.max_mg && (
                      <button
                        type="button"
                        onClick={() => {
                          form.setData((prev) => ({
                            ...prev,
                            dose_mg: String(doseInfo.max_mg),
                            dose_volume: doseInfo.max_volume ? String(doseInfo.max_volume) : '',
                          }));
                        }}
                        className="rounded bg-surface-container px-2 py-1 text-[11px] font-semibold text-primary hover:bg-surface-container-high transition-colors"
                      >
                        Aplicar máxima ({doseInfo.max_mg} mg)
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* MANUAL MODE (Fuera de catálogo / S3) */}
        {mode === 'manual' && (
          <div className="space-y-3">
            <div className="rounded-xl border border-secondary/30 bg-secondary-container/50 p-3 text-xs text-on-secondary-container">
              <strong>Medicamento fuera de catálogo:</strong> Se guardará en la historia clínica
              sin cálculo automático de dosis (UC-11 alt A).
            </div>

            <div>
              <label className="block text-sm font-semibold text-on-surface">
                Nombre del medicamento <span className="text-error">*</span>
                <input
                  type="text"
                  required
                  value={form.data.medication_name}
                  onChange={(e) => form.setData('medication_name', e.target.value)}
                  placeholder="Ej. Doxiciclina 100 mg cápsulas..."
                  className={inputClass}
                />
              </label>
              {form.errors.medication_name && (
                <span className="mt-1 block text-xs font-medium text-error">
                  {form.errors.medication_name}
                </span>
              )}
            </div>
          </div>
        )}

        {/* ALLERGY WARNING BANNER & CONFIRMATION CHECKBOX (UC-13 / S5 / RN-07) */}
        {hasAllergyWarning && (
          <div className="rounded-xl border border-error/40 bg-error-container p-4 text-on-error-container space-y-2 shadow-xs">
            <div className="flex items-start gap-2.5">
              <span className="material-symbols-outlined text-[22px] text-error">warning</span>
              <div>
                <strong className="block text-xs uppercase tracking-wider text-error">
                  ALERTA DE ALERGIA DETECTADA (RN-07)
                </strong>
                <p className="mt-0.5 text-xs text-on-error-container/90">
                  El paciente tiene registrada una alergia con coincidencia en:{' '}
                  <strong>{allergyList.join(', ')}</strong>.
                </p>
              </div>
            </div>

            <label className="flex items-start gap-2 rounded-lg bg-surface-container-lowest/90 p-2.5 text-xs font-semibold text-on-surface cursor-pointer">
              <input
                type="checkbox"
                required
                checked={form.data.allergy_confirmed}
                onChange={(e) => form.setData('allergy_confirmed', e.target.checked)}
                className="mt-0.5 rounded text-error focus:ring-error"
              />
              <span>
                Confirmo la prescripción bajo mi responsabilidad facultativa a pesar de la alerta de
                alergia (RN-07).
              </span>
            </label>
            {form.errors.allergy_confirmed && (
              <span className="block text-xs font-medium text-error">
                {form.errors.allergy_confirmed}
              </span>
            )}
          </div>
        )}

        {/* DOSAGE, ROUTE, FREQUENCY & DURATION */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-semibold text-on-surface">
              Dosis a administrar (mg) <span className="text-error">*</span>
              <input
                type="number"
                step="any"
                min="0.0001"
                required
                value={form.data.dose_mg}
                onChange={(e) => form.setData('dose_mg', e.target.value)}
                placeholder="Ej. 125"
                className={inputClass}
              />
            </label>
            {form.errors.dose_mg && (
              <span className="mt-1 block text-xs font-medium text-error">{form.errors.dose_mg}</span>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-on-surface">
              Dosis en volumen o unidades (opcional)
              <input
                type="number"
                step="any"
                min="0"
                value={form.data.dose_volume}
                onChange={(e) => form.setData('dose_volume', e.target.value)}
                placeholder="Ej. 2.5 (ml o tabletas)"
                className={inputClass}
              />
            </label>
            {form.errors.dose_volume && (
              <span className="mt-1 block text-xs font-medium text-error">
                {form.errors.dose_volume}
              </span>
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-sm font-semibold text-on-surface">
              Vía de administración <span className="text-error">*</span>
              <select
                value={form.data.route}
                onChange={(e) => form.setData('route', e.target.value)}
                className={inputClass}
              >
                {routes.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </label>
            {form.errors.route && (
              <span className="mt-1 block text-xs font-medium text-error">{form.errors.route}</span>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-on-surface">
              Frecuencia <span className="text-error">*</span>
              <input
                type="text"
                required
                value={form.data.frequency}
                onChange={(e) => form.setData('frequency', e.target.value)}
                placeholder="Ej. Cada 12 horas, Cada 24 horas..."
                className={inputClass}
              />
            </label>
            {form.errors.frequency && (
              <span className="mt-1 block text-xs font-medium text-error">
                {form.errors.frequency}
              </span>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-on-surface">
              Duración (días) <span className="text-error">*</span>
              <input
                type="number"
                step="1"
                min="1"
                required
                value={form.data.duration_days}
                onChange={(e) => form.setData('duration_days', e.target.value)}
                placeholder="Ej. 7"
                className={inputClass}
              />
            </label>
            {form.errors.duration_days && (
              <span className="mt-1 block text-xs font-medium text-error">
                {form.errors.duration_days}
              </span>
            )}
          </div>
        </div>

        {/* Instrucciones / Posología */}
        <div>
          <label className="block text-sm font-semibold text-on-surface">
            Indicaciones especiales e instrucciones
            <textarea
              rows={2}
              value={form.data.instructions}
              onChange={(e) => form.setData('instructions', e.target.value)}
              placeholder="Ej. Administrar junto con alimento. Suspender si presenta diarrea..."
              className={inputClass}
            />
          </label>
          {form.errors.instructions && (
            <span className="mt-1 block text-xs font-medium text-error">
              {form.errors.instructions}
            </span>
          )}
        </div>

        {clientError && (
          <div className="rounded-xl border border-error/40 bg-error-container p-3 text-xs font-semibold text-on-error-container">
            {clientError}
          </div>
        )}

        <ModalActions
          onClose={onClose}
          label="Prescribir y guardar tratamiento"
          disabled={form.processing}
        />
      </form>
    </Modal>
  );
}

// Modal: Nueva / Editar Consulta
function ConsultationModal({
  title,
  pet,
  consultation,
  appointmentId = null,
  initialReason = '',
  diagnosisTypes,
  onClose,
}: {
  title: string;
  pet: Pet & { current_weight: number | null };
  consultation?: Consultation;
  appointmentId?: number | null;
  initialReason?: string;
  diagnosisTypes: Option[];
  onClose: () => void;
}) {
  const isEdit = Boolean(consultation);

  const form = useForm({
    appointment_id: consultation?.appointment_id ?? appointmentId,
    reason: consultation?.reason ?? initialReason,
    anamnesis: consultation?.anamnesis ?? '',
    weight: consultation ? String(consultation.weight) : (pet.current_weight ? String(pet.current_weight) : ''),
    temperature: consultation ? String(consultation.temperature) : '',
    heart_rate: consultation?.heart_rate ? String(consultation.heart_rate) : '',
    respiratory_rate: consultation?.respiratory_rate ? String(consultation.respiratory_rate) : '',
    physical_exam: consultation?.physical_exam ?? '',
    diagnosis: consultation?.diagnosis ?? '',
    diagnosis_type: consultation?.diagnosis_type ?? 'presuntivo',
  });

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (isEdit && consultation) {
      form.put(`/consultas/${consultation.id}`, {
        onSuccess: onClose,
      });
    } else {
      form.post(`/mascotas/${pet.id}/consultas`, {
        onSuccess: onClose,
      });
    }
  };

  return (
    <Modal title={title} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {form.errors.appointment_id && (
          <div className="rounded-lg bg-error-container p-3 text-xs text-on-error-container">
            {form.errors.appointment_id}
          </div>
        )}
        {('pet_id' in form.errors) && (
          <div className="rounded-lg bg-error-container p-3 text-xs text-on-error-container">
            {(form.errors as Record<string, string>).pet_id}
          </div>
        )}

        {/* Motivo */}
        <div>
          <label className="block text-sm font-semibold text-on-surface">
            Motivo de la consulta <span className="text-error">*</span>
            <input
              type="text"
              required
              value={form.data.reason}
              onChange={(e) => form.setData('reason', e.target.value)}
              placeholder="Ej. Control de rutina, decaimiento, tos..."
              className={inputClass}
            />
          </label>
          {form.errors.reason && (
            <span className="mt-1 block text-xs text-error font-medium">{form.errors.reason}</span>
          )}
        </div>

        {/* Anamnesis */}
        <div>
          <label className="block text-sm font-semibold text-on-surface">
            Anamnesis (historia clínica reciente relatada por el tutor)
            <textarea
              rows={3}
              value={form.data.anamnesis}
              onChange={(e) => form.setData('anamnesis', e.target.value)}
              placeholder="Evolución de los síntomas, apetito, ingesta de agua, deposiciones..."
              className={inputClass}
            />
          </label>
          {form.errors.anamnesis && (
            <span className="mt-1 block text-xs text-error font-medium">{form.errors.anamnesis}</span>
          )}
        </div>

        {/* Constantes obligatorias: Peso y Temperatura */}
        <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-primary">
            Constantes fisiológicas obligatorias (RN-09)
          </span>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-semibold text-on-surface">
                Peso (kg) <span className="text-error">*</span>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={form.data.weight}
                  onChange={(e) => form.setData('weight', e.target.value)}
                  placeholder="Ej. 12.50"
                  className={inputClass}
                />
              </label>
              {form.errors.weight && (
                <span className="mt-1 block text-xs text-error font-medium">{form.errors.weight}</span>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-on-surface">
                Temperatura (°C) <span className="text-error">*</span>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={form.data.temperature}
                  onChange={(e) => form.setData('temperature', e.target.value)}
                  placeholder="Ej. 38.5"
                  className={inputClass}
                />
              </label>
              {form.errors.temperature && (
                <span className="mt-1 block text-xs text-error font-medium">
                  {form.errors.temperature}
                </span>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-semibold text-on-surface">
                Frecuencia cardiaca (lpm)
                <input
                  type="number"
                  step="1"
                  value={form.data.heart_rate}
                  onChange={(e) => form.setData('heart_rate', e.target.value)}
                  placeholder="Opcional"
                  className={inputClass}
                />
              </label>
              {form.errors.heart_rate && (
                <span className="mt-1 block text-xs text-error font-medium">
                  {form.errors.heart_rate}
                </span>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-on-surface">
                Frecuencia respiratoria (rpm)
                <input
                  type="number"
                  step="1"
                  value={form.data.respiratory_rate}
                  onChange={(e) => form.setData('respiratory_rate', e.target.value)}
                  placeholder="Opcional"
                  className={inputClass}
                />
              </label>
              {form.errors.respiratory_rate && (
                <span className="mt-1 block text-xs text-error font-medium">
                  {form.errors.respiratory_rate}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Examen físico */}
        <div>
          <label className="block text-sm font-semibold text-on-surface">
            Examen físico (hallazgos clínicos)
            <textarea
              rows={3}
              value={form.data.physical_exam}
              onChange={(e) => form.setData('physical_exam', e.target.value)}
              placeholder="Condición corporal, mucosas, palpación abdominal, auscultación..."
              className={inputClass}
            />
          </label>
          {form.errors.physical_exam && (
            <span className="mt-1 block text-xs text-error font-medium">
              {form.errors.physical_exam}
            </span>
          )}
        </div>

        {/* Diagnóstico */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="block text-sm font-semibold text-on-surface">
              Diagnóstico
              <input
                type="text"
                value={form.data.diagnosis}
                onChange={(e) => form.setData('diagnosis', e.target.value)}
                placeholder="Diagnóstico clínico (obligatorio para cerrar la consulta)"
                className={inputClass}
              />
            </label>
            {form.errors.diagnosis && (
              <span className="mt-1 block text-xs text-error font-medium">
                {form.errors.diagnosis}
              </span>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-on-surface">
              Tipo de diagnóstico
              <select
                value={form.data.diagnosis_type}
                onChange={(e) => form.setData('diagnosis_type', e.target.value as 'presuntivo' | 'definitivo')}
                className={inputClass}
              >
                {diagnosisTypes.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            {form.errors.diagnosis_type && (
              <span className="mt-1 block text-xs text-error font-medium">
                {form.errors.diagnosis_type}
              </span>
            )}
          </div>
        </div>

        <ModalActions
          onClose={onClose}
          label={isEdit ? 'Guardar cambios' : 'Registrar consulta'}
          disabled={form.processing}
        />
      </form>
    </Modal>
  );
}

// Modal: Cerrar Consulta (S3 / RN-04)
function CloseConsultationModal({
  consultation,
  onClose,
}: {
  consultation: Consultation;
  onClose: () => void;
}) {
  const [closing, setClosing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleClose = () => {
    setClosing(true);
    setErrorMessage(null);
    router.post(
      `/consultas/${consultation.id}/cerrar`,
      {},
      {
        onSuccess: onClose,
        onError: (errors) => {
          setClosing(false);
          setErrorMessage(
            errors.diagnosis ||
              errors.status ||
              Object.values(errors)[0] ||
              'No se pudo cerrar la consulta.'
          );
        },
      }
    );
  };

  return (
    <Modal title={`Cerrar Consulta #${consultation.id}`} onClose={onClose}>
      <div className="space-y-4">
        <p className="text-sm text-on-surface">
          ¿Estás seguro de que deseas cerrar la consulta clínica de{' '}
          <strong>{consultation.reason}</strong>?
        </p>

        <div className="rounded-xl border border-amber-300/60 bg-amber-50 p-4 text-xs text-amber-950 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-100">
          <strong className="block font-bold">Regla de inalterabilidad (RN-04):</strong>
          Una consulta cerrada se marca como inalterable y no podrá modificarse. Cualquier
          corrección o agregado posterior deberá realizarse mediante una{' '}
          <strong>nota aclaratoria</strong>.
        </div>

        {!consultation.diagnosis && (
          <div className="rounded-xl border border-error/40 bg-error-container p-3 text-xs text-on-error-container">
            ⚠️ <strong>Diagnóstico faltante:</strong> Se requiere registrar un diagnóstico antes de cerrar la consulta.
          </div>
        )}

        {errorMessage && (
          <div className="rounded-xl border border-error/40 bg-error-container p-3 text-xs text-on-error-container">
            {errorMessage}
          </div>
        )}

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-sm font-semibold text-on-surface-variant hover:bg-surface-container transition-colors"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={closing}
            onClick={handleClose}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-on-primary hover:bg-primary/90 disabled:opacity-50 transition-colors"
          >
            {closing ? 'Cerrando...' : 'Confirmar cierre inalterable'}
          </button>
        </div>
      </div>
    </Modal>
  );
}

// Modal: Agregar Nota de Evolución / Aclaratoria (S4 / S5)
function AddNoteModal({
  consultation,
  noteTypes,
  onClose,
}: {
  consultation: Consultation;
  noteTypes: Option[];
  onClose: () => void;
}) {
  const isClosed = consultation.status === 'cerrada';
  const consultationTreatments = consultation.treatments || [];

  const form = useForm<{
    type: 'evolucion' | 'aclaratoria';
    body: string;
    treatment_id: number | null;
  }>({
    type: isClosed ? 'aclaratoria' : 'evolucion',
    body: '',
    treatment_id: null,
  });

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    form.post(`/consultas/${consultation.id}/notas`, {
      onSuccess: onClose,
    });
  };

  return (
    <Modal
      title={isClosed ? 'Registrar Nota Aclaratoria' : 'Agregar Nota de Evolución'}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {isClosed ? (
          <div className="rounded-xl border border-amber-300/60 bg-amber-50 p-3 text-xs text-amber-950 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-100">
            <strong>Consulta cerrada:</strong> Toda modificación a una consulta cerrada se registra
            exclusivamente como <strong>nota aclaratoria</strong> con médico responsable y fecha (RN-04).
          </div>
        ) : (
          <div>
            <label className="block text-sm font-semibold text-on-surface">
              Tipo de nota
              <select
                value={form.data.type}
                onChange={(e) =>
                  form.setData('type', e.target.value as 'evolucion' | 'aclaratoria')
                }
                className={inputClass}
              >
                {noteTypes.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
            {form.errors.type && (
              <span className="mt-1 block text-xs text-error font-medium">{form.errors.type}</span>
            )}
          </div>
        )}

        {consultationTreatments.length > 0 && (
          <div>
            <label className="block text-sm font-semibold text-on-surface">
              Tratamiento relacionado
              <select
                value={form.data.treatment_id ?? ''}
                onChange={(e) =>
                  form.setData(
                    'treatment_id',
                    e.target.value ? Number(e.target.value) : null
                  )
                }
                className={inputClass}
              >
                <option value="">General (toda la consulta)</option>
                {consultationTreatments.map((treatment) => (
                  <option key={treatment.id} value={treatment.id}>
                    {treatment.medication_name}
                  </option>
                ))}
              </select>
            </label>
            {form.errors.treatment_id && (
              <span className="mt-1 block text-xs text-error font-medium">
                {form.errors.treatment_id}
              </span>
            )}
          </div>
        )}

        <div>
          <label className="block text-sm font-semibold text-on-surface">
            Detalle de la nota <span className="text-error">*</span>
            <textarea
              required
              rows={4}
              value={form.data.body}
              onChange={(e) => form.setData('body', e.target.value)}
              placeholder={
                isClosed
                  ? 'Describa la rectificación o aclaración sobre la consulta...'
                  : 'Describa la respuesta al tratamiento, cambios en síntomas u observaciones...'
              }
              className={inputClass}
            />
          </label>
          {form.errors.body && (
            <span className="mt-1 block text-xs text-error font-medium">{form.errors.body}</span>
          )}
        </div>

        <ModalActions
          onClose={onClose}
          label="Guardar nota"
          disabled={form.processing || !form.data.body.trim()}
        />
      </form>
    </Modal>
  );
}

// Modal: Adjuntar Estudio Complementario (S6 / RN-13)
function AddAttachmentModal({
  consultation,
  studyTypes,
  onClose,
}: {
  consultation: Consultation;
  studyTypes: Option[];
  onClose: () => void;
}) {
  const [fileError, setFileError] = useState<string | null>(null);

  const form = useForm<{
    study_type: string;
    file: File | null;
  }>({
    study_type: studyTypes[0]?.value || 'laboratorio',
    file: null,
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError(null);
    const selected = e.target.files?.[0] ?? null;
    if (!selected) {
      form.setData('file', null);
      return;
    }

    const maxBytes = 10 * 1024 * 1024; // 10 MB
    if (selected.size > maxBytes) {
      setFileError('Solo se permiten archivos PDF, JPG o PNG de hasta 10 MB.');
      e.target.value = '';
      form.setData('file', null);
      return;
    }

    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
    const ext = selected.name.split('.').pop()?.toLowerCase();
    const allowedExts = ['pdf', 'jpg', 'jpeg', 'png'];

    if (!allowedTypes.includes(selected.type) && (!ext || !allowedExts.includes(ext))) {
      setFileError('Solo se permiten archivos PDF, JPG o PNG de hasta 10 MB.');
      e.target.value = '';
      form.setData('file', null);
      return;
    }

    form.setData('file', selected);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.data.file) {
      setFileError('Selecciona un archivo para adjuntar.');
      return;
    }

    form.post(`/consultas/${consultation.id}/adjuntos`, {
      forceFormData: true,
      onSuccess: onClose,
    });
  };

  return (
    <Modal title="Adjuntar Estudio Complementario" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-on-surface">
            Tipo de estudio <span className="text-error">*</span>
            <select
              value={form.data.study_type}
              onChange={(e) => form.setData('study_type', e.target.value)}
              className={inputClass}
            >
              {studyTypes.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
          {form.errors.study_type && (
            <span className="mt-1 block text-xs text-error font-medium">
              {form.errors.study_type}
            </span>
          )}
        </div>

        <div>
          <label className="block text-sm font-semibold text-on-surface">
            Archivo del estudio <span className="text-error">*</span>
            <input
              type="file"
              required
              accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
              onChange={handleFileChange}
              className="mt-1.5 block w-full text-xs text-on-surface-variant file:mr-3 file:rounded-lg file:border-0 file:bg-surface-container file:px-3 file:py-2 file:text-xs file:font-semibold file:text-on-surface hover:file:bg-surface-container-high"
            />
          </label>
          <p className="mt-1 text-xs text-on-surface-variant">
            Formatos permitidos: PDF, JPG o PNG, máx. 10 MB (RN-13).
          </p>
          {(fileError || form.errors.file) && (
            <span className="mt-1 block text-xs text-error font-medium">
              {fileError || form.errors.file}
            </span>
          )}
        </div>

        <ModalActions
          onClose={onClose}
          label="Cargar archivo"
          disabled={form.processing || !form.data.file}
        />
      </form>
    </Modal>
  );
}

// Modal: Anular Adjunto (S6 / RN-13)
function VoidAttachmentModal({
  attachment,
  onClose,
}: {
  attachment: Attachment;
  onClose: () => void;
}) {
  const form = useForm({
    reason: '',
  });

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    form.post(`/adjuntos/${attachment.id}/anular`, {
      onSuccess: onClose,
    });
  };

  return (
    <Modal title="Anular Estudio Complementario" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-sm text-on-surface">
          ¿Deseas anular el archivo <strong>{attachment.original_name}</strong>?
        </p>

        <div className="rounded-xl border border-amber-300/60 bg-amber-50 p-3 text-xs text-amber-950 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-100">
          Un adjunto no se elimina: se marca como &ldquo;Anulado&rdquo;, se conserva en auditoría
          y dejará de mostrarse en la historia clínica del paciente (RN-13).
        </div>

        <div>
          <label className="block text-sm font-semibold text-on-surface">
            Motivo de anulación <span className="text-error">*</span>
            <textarea
              required
              rows={3}
              value={form.data.reason}
              onChange={(e) => form.setData('reason', e.target.value)}
              placeholder="Indica el motivo por el cual se anula el archivo..."
              className={inputClass}
            />
          </label>
          {form.errors.reason && (
            <span className="mt-1 block text-xs text-error font-medium">{form.errors.reason}</span>
          )}
        </div>

        <ModalActions
          onClose={onClose}
          label="Confirmar anulación"
          disabled={form.processing || !form.data.reason.trim()}
        />
      </form>
    </Modal>
  );
}

// Modal: Registrar Antecedente / Alergia (S5)
function AddBackgroundModal({
  pet,
  backgroundTypes,
  onClose,
}: {
  pet: Pet;
  backgroundTypes: Option[];
  onClose: () => void;
}) {
  const form = useForm({
    type: backgroundTypes[0]?.value || 'alergia',
    description: '',
  });

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    form.post(`/mascotas/${pet.id}/antecedentes`, {
      onSuccess: onClose,
    });
  };

  return (
    <Modal title={`Registrar Antecedente para ${pet.name}`} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-on-surface">
            Tipo de antecedente <span className="text-error">*</span>
            <select
              value={form.data.type}
              onChange={(e) => form.setData('type', e.target.value)}
              className={inputClass}
            >
              {backgroundTypes.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
          {form.errors.type && (
            <span className="mt-1 block text-xs text-error font-medium">{form.errors.type}</span>
          )}
        </div>

        <div>
          <label className="block text-sm font-semibold text-on-surface">
            Descripción detallada <span className="text-error">*</span>
            <textarea
              required
              rows={3}
              value={form.data.description}
              onChange={(e) => form.setData('description', e.target.value)}
              placeholder="Ej. Alergia a la penicilina, displasia de cadera diagnosticada, etc."
              className={inputClass}
            />
          </label>
          {form.errors.description && (
            <span className="mt-1 block text-xs text-error font-medium">
              {form.errors.description}
            </span>
          )}
        </div>

        <ModalActions
          onClose={onClose}
          label="Guardar antecedente"
          disabled={form.processing || !form.data.description.trim()}
        />
      </form>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// APPLY VACCINE MODAL (Fase 5: UC-15..16 / S2..S4)
// ---------------------------------------------------------------------------
function ApplyVaccineModal({
  pet,
  vaccines,
  consultations,
  onClose,
}: {
  pet: Pet;
  vaccines: Vaccine[];
  consultations: Consultation[];
  onClose: () => void;
}) {
  const [nextDoseInfo, setNextDoseInfo] = useState<NextDoseResult | null>(null);
  const [loadingNextDose, setLoadingNextDose] = useState(false);
  const [clientError, setClientError] = useState<string | null>(null);

  const initialVaccineId = vaccines[0]?.id ? String(vaccines[0].id) : '';

  const form = useForm({
    vaccine_id: initialVaccineId as string | number,
    consultation_id: '' as string | number,
    lot_number: '',
    applied_at: todayLocal(),
    next_dose_date: '',
    notes: '',
  });

  const fetchNextDose = async (vaccineId: string | number, date: string) => {
    if (!vaccineId || !date) {
      setNextDoseInfo(null);
      return;
    }
    setLoadingNextDose(true);
    setClientError(null);
    try {
      const res = await fetch(
        `/mascotas/${pet.id}/vacunas/proxima-dosis?vaccine_id=${encodeURIComponent(vaccineId)}&applied_at=${encodeURIComponent(date)}`,
        { headers: { Accept: 'application/json' } }
      );
      if (res.ok) {
        const data: NextDoseResult = await res.json();
        setNextDoseInfo(data);
        if (data.next_dose_date) {
          form.setData('next_dose_date', data.next_dose_date);
        } else if (data.scheme_complete) {
          form.setData('next_dose_date', '');
        }
      }
    } catch {
      // Gracefully handled
    } finally {
      setLoadingNextDose(false);
    }
  };

  useEffect(() => {
    if (form.data.vaccine_id && form.data.applied_at) {
      fetchNextDose(form.data.vaccine_id, form.data.applied_at);
    }
  }, [form.data.vaccine_id, form.data.applied_at]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setClientError(null);

    if (!form.data.vaccine_id) {
      setClientError('Selecciona una vacuna o biológico.');
      return;
    }

    if (!form.data.lot_number.trim()) {
      setClientError('Ingresa el número de lote oficial del biológico.');
      return;
    }

    if (!form.data.applied_at) {
      setClientError('Ingresa la fecha de aplicación.');
      return;
    }

    if (nextDoseInfo?.requires_manual_date && !form.data.next_dose_date) {
      setClientError('La vacuna no tiene intervalo registrado. Ingrese la fecha de la próxima dosis manualmente.');
      return;
    }

    form.transform((data) => ({
      vaccine_id: Number(data.vaccine_id),
      consultation_id: data.consultation_id ? Number(data.consultation_id) : undefined,
      lot_number: data.lot_number.trim(),
      applied_at: data.applied_at,
      next_dose_date: data.next_dose_date || undefined,
      notes: data.notes ? data.notes.trim() : undefined,
    }));
    form.post(`/mascotas/${pet.id}/vacunas`, {
      onSuccess: onClose,
    });
  };

  return (
    <Modal title={`Registrar Vacunación / Antiparasitario: ${pet.name}`} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {vaccines.length === 0 ? (
          <div className="rounded-xl border border-error/40 bg-error-container p-4 text-xs font-semibold text-on-error-container">
            No se encontraron vacunas activas compatibles con la especie de {pet.name} ({pet.species_label || pet.species}).
            Por favor, registra o activa biológicos autorizados en el Catálogo antes de registrar una aplicación (RN-06).
          </div>
        ) : (
          <>
            {/* Vacuna / Biológico select */}
            <div>
              <label className="block text-sm font-semibold text-on-surface">
                Vacuna o biológico <span className="text-error">*</span>
                <select
                  value={form.data.vaccine_id}
                  onChange={(e) => form.setData('vaccine_id', e.target.value)}
                  className={inputClass}
                >
                  <option value="">Selecciona un biológico compatible...</option>
                  {vaccines.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} ({v.laboratory}) — {v.product_type_label || (v.product_type === 'vacuna' ? 'Vacuna' : 'Antiparasitario')}
                    </option>
                  ))}
                </select>
              </label>
              {form.errors.vaccine_id && (
                <span className="mt-1 block text-xs font-medium text-error">
                  {form.errors.vaccine_id}
                </span>
              )}
            </div>

            {/* Número de lote y Fecha de aplicación */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-semibold text-on-surface">
                  Número de lote <span className="text-error">*</span>
                  <input
                    type="text"
                    required
                    value={form.data.lot_number}
                    onChange={(e) => form.setData('lot_number', e.target.value)}
                    placeholder="Ej. LOT-2026-X88, B-9042..."
                    className={inputClass}
                  />
                </label>
                {form.errors.lot_number && (
                  <span className="mt-1 block text-xs font-medium text-error">
                    {form.errors.lot_number}
                  </span>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-on-surface">
                  Fecha de aplicación <span className="text-error">*</span>
                  <input
                    type="date"
                    required
                    max={todayLocal()}
                    value={form.data.applied_at}
                    onChange={(e) => form.setData('applied_at', e.target.value)}
                    className={inputClass}
                  />
                </label>
                {form.errors.applied_at && (
                  <span className="mt-1 block text-xs font-medium text-error">
                    {form.errors.applied_at}
                  </span>
                )}
              </div>
            </div>

            {/* Consulta vinculada (opcional) */}
            <div>
              <label className="block text-sm font-semibold text-on-surface">
                Consulta clínica vinculada (opcional)
                <select
                  value={form.data.consultation_id}
                  onChange={(e) => form.setData('consultation_id', e.target.value)}
                  className={inputClass}
                >
                  <option value="">Sin consulta vinculada (Aplicación independiente)</option>
                  {consultations.map((c) => (
                    <option key={c.id} value={c.id}>
                      Consulta #{c.id} ({c.status_label}) — {parseDate(c.created_at).toLocaleDateString('es-ES')} {c.reason ? `· ${c.reason}` : ''}
                    </option>
                  ))}
                </select>
              </label>
              <span className="mt-0.5 block text-[11px] text-on-surface-variant">
                Vincular si la vacuna se aplicó dentro de una consulta médica específica.
              </span>
              {form.errors.consultation_id && (
                <span className="mt-1 block text-xs font-medium text-error">
                  {form.errors.consultation_id}
                </span>
              )}
            </div>

            {/* Loading dose calculation */}
            {loadingNextDose && (
              <div className="flex items-center gap-2 rounded-xl bg-surface-container-low p-3 text-xs text-on-surface-variant">
                <span className="material-symbols-outlined animate-spin text-[16px]">progress_activity</span>
                <span>Calculando dosis y fecha sugerida según intervalo (RN-06)...</span>
              </div>
            )}

            {/* Next Dose Calculation Banner */}
            {nextDoseInfo && !loadingNextDose && (
              <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold uppercase tracking-wider text-primary">
                    Cálculo de Esquema Vacunal
                  </span>
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-bold text-primary">
                    Dosis #{nextDoseInfo.dose_number}
                  </span>
                </div>

                {nextDoseInfo.scheme_complete ? (
                  <div className="rounded-lg bg-secondary-container/80 p-2.5 text-on-secondary-container font-semibold">
                    <span className="material-symbols-outlined mr-1 text-[16px] align-middle">check_circle</span>
                    Esquema completo. Esta aplicación completa las dosis requeridas para este biológico (UC-15 alt A).
                  </div>
                ) : nextDoseInfo.requires_manual_date ? (
                  <div className="rounded-lg bg-amber-500/15 p-2.5 text-amber-900 dark:text-amber-200 font-semibold border border-amber-400/40">
                    <span className="material-symbols-outlined mr-1 text-[16px] align-middle">warning</span>
                    {nextDoseInfo.message || 'La vacuna no tiene intervalo registrado. Ingrese la fecha de la próxima dosis manualmente.'}
                  </div>
                ) : nextDoseInfo.next_dose_date ? (
                  <div className="rounded-lg bg-surface-container-lowest/90 p-2.5 text-on-surface">
                    <span className="text-on-surface-variant">Fecha sugerida por intervalo ({nextDoseInfo.next_dose_date}):</span>
                    <p className="font-bold text-primary">
                      {parseDate(nextDoseInfo.next_dose_date).toLocaleDateString('es-ES', {
                        day: '2-digit',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                ) : null}
              </div>
            )}

            {/* Fecha de próxima dosis / refuerzo */}
            <div>
              <label className="block text-sm font-semibold text-on-surface">
                Fecha de próxima dosis / refuerzo{' '}
                {nextDoseInfo?.requires_manual_date && <span className="text-error">*</span>}
                <input
                  type="date"
                  required={Boolean(nextDoseInfo?.requires_manual_date)}
                  min={form.data.applied_at || undefined}
                  value={form.data.next_dose_date}
                  onChange={(e) => form.setData('next_dose_date', e.target.value)}
                  className={inputClass}
                />
              </label>
              <span className="mt-0.5 block text-[11px] text-on-surface-variant">
                {nextDoseInfo?.requires_manual_date
                  ? 'Obligatorio: ingresa manualmente la fecha del próximo refuerzo (RN-06 E1).'
                  : 'Puedes ajustar o confirmar la fecha sugerida según criterio clínico (UC-16 alt A).'}
              </span>
              {form.errors.next_dose_date && (
                <span className="mt-1 block text-xs font-medium text-error">
                  {form.errors.next_dose_date}
                </span>
              )}
            </div>

            {/* Observaciones */}
            <div>
              <label className="block text-sm font-semibold text-on-surface">
                Observaciones o notas facultativas (opcional)
                <textarea
                  rows={2}
                  value={form.data.notes}
                  onChange={(e) => form.setData('notes', e.target.value)}
                  placeholder="Ej. Paciente tolera adecuadamente la aplicación. Sin reacciones inmediatas..."
                  className={inputClass}
                />
              </label>
              {form.errors.notes && (
                <span className="mt-1 block text-xs font-medium text-error">
                  {form.errors.notes}
                </span>
              )}
            </div>

            {clientError && (
              <div className="rounded-xl border border-error/40 bg-error-container p-3 text-xs font-semibold text-on-error-container">
                {clientError}
              </div>
            )}

            <ModalActions
              onClose={onClose}
              label="Registrar aplicación de vacuna"
              disabled={form.processing}
            />
          </>
        )}
      </form>
    </Modal>
  );
}

// Generic Modal Base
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

// Seccion y Editor: Servicios realizados en la consulta (UC-20 / S6)
function ConsultationServicesSection({
  consultation,
  serviceOptions,
}: {
  consultation: Consultation;
  serviceOptions: ServiceOption[];
}) {
  const canEdit = Boolean(consultation.can_edit);
  const consultServices = consultation.services || [];

  const [items, setItems] = useState<ConsultationServiceItem[]>(() =>
    consultServices.map((s) => ({
      service_id: s.service_id,
      name: s.name,
      price: s.price,
      quantity: s.quantity,
    }))
  );

  const [selectedServiceId, setSelectedServiceId] = useState<number | ''>('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setItems(
      (consultation.services || []).map((s) => ({
        service_id: s.service_id,
        name: s.name,
        price: s.price,
        quantity: s.quantity,
      }))
    );
  }, [consultation.services]);

  const addedIds = useMemo(() => new Set(items.map((i) => i.service_id)), [items]);
  const availableOptions = useMemo(
    () => serviceOptions.filter((opt) => !addedIds.has(opt.id)),
    [serviceOptions, addedIds]
  );

  const handleAddService = () => {
    if (!selectedServiceId) return;
    const opt = serviceOptions.find((s) => s.id === selectedServiceId);
    if (!opt) return;

    setItems((prev) => [
      ...prev,
      {
        service_id: opt.id,
        name: opt.name,
        price: opt.price,
        quantity: 1,
      },
    ]);
    setSelectedServiceId('');
  };

  const handleQuantityChange = (index: number, newQty: number) => {
    setItems((prev) => {
      const next = [...prev];
      const val = Math.min(99, Math.max(1, isNaN(newQty) ? 1 : newQty));
      next[index] = { ...next[index], quantity: val };
      return next;
    });
  };

  const handleRemove = (index: number) => {
    setItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSave = () => {
    setSaving(true);
    setError(null);

    const url =
      typeof route === 'function'
        ? route('consultations.services.sync', consultation.id)
        : `/consultas/${consultation.id}/servicios`;

    router.put(
      url,
      {
        items: items.map((i) => ({
          service_id: i.service_id,
          quantity: i.quantity,
        })),
      },
      {
        preserveScroll: true,
        onSuccess: () => {
          setSaving(false);
        },
        onError: (errs) => {
          setSaving(false);
          setError(Object.values(errs).join(', '));
        },
      }
    );
  };

  // Modo solo lectura para todos los usuarios cuando can_edit es falso
  if (!canEdit) {
    return (
      <div className="border-t border-surface-container-high/40 pt-4">
        <div className="mb-2 flex items-center justify-between">
          <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-on-surface">
            <span className="material-symbols-outlined text-[16px] text-primary">
              medical_services
            </span>
            <span>Servicios realizados ({consultServices.length})</span>
          </h4>
        </div>

        {consultServices.length > 0 ? (
          <div className="space-y-1.5">
            {consultServices.map((service) => (
              <div
                key={service.service_id}
                className="flex items-center justify-between rounded-xl border border-surface-container-high/60 bg-surface-container-low/30 p-2.5 text-xs"
              >
                <div className="flex items-center gap-2">
                  <span className="font-bold text-on-surface">{service.name}</span>
                  <span className="rounded bg-surface-container-high px-1.5 py-0.5 text-[10px] font-semibold text-on-surface-variant">
                    × {service.quantity}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-on-surface-variant">
                  <span className="font-semibold text-primary">
                    {formatMoney(parseFloat(service.price) * service.quantity)}
                  </span>
                  <span className="text-[10px]">
                    ({formatMoney(service.price)} c/u)
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-on-surface-variant italic">
            Sin servicios registrados
          </p>
        )}
      </div>
    );
  }

  // Modo editor cuando can_edit es verdadero (S6)
  return (
    <div className="border-t border-surface-container-high/40 pt-4">
      <div className="mb-2 flex items-center justify-between">
        <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-on-surface">
          <span className="material-symbols-outlined text-[16px] text-primary">
            medical_services
          </span>
          <span>Servicios realizados ({items.length})</span>
        </h4>
      </div>

      <div className="space-y-3">
        {/* Selector de servicio para agregar */}
        {availableOptions.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedServiceId}
              onChange={(e) =>
                setSelectedServiceId(e.target.value ? Number(e.target.value) : '')
              }
              className="rounded-lg bg-surface-container-low px-3 py-1.5 text-xs font-semibold text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Seleccionar servicio para agregar...</option>
              {availableOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.name} ({formatMoney(opt.price)})
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleAddService}
              disabled={!selectedServiceId}
              className="inline-flex items-center gap-1 rounded-lg bg-surface-container px-2.5 py-1.5 text-xs font-semibold text-primary hover:bg-surface-container-high disabled:opacity-50 transition-colors"
            >
              <span className="material-symbols-outlined text-[15px]">add</span>
              <span>Agregar servicio</span>
            </button>
          </div>
        )}

        {/* Lista de servicios en edicion */}
        {items.length > 0 ? (
          <div className="space-y-1.5">
            {items.map((item, idx) => {
              const opt = serviceOptions.find((s) => s.id === item.service_id);
              const priceNum = opt ? parseFloat(opt.price) : parseFloat(item.price || '0');
              const lineTotal = priceNum * item.quantity;

              return (
                <div
                  key={item.service_id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-surface-container-high/60 bg-surface-container-low/30 p-2.5 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <span className="font-bold text-on-surface">{item.name}</span>
                    <span className="ml-2 text-on-surface-variant font-medium">
                      ({formatMoney(item.price)})
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] text-on-surface-variant font-medium">Cant:</span>
                      <input
                        type="number"
                        min="1"
                        max="99"
                        value={item.quantity}
                        onChange={(e) =>
                          handleQuantityChange(idx, parseInt(e.target.value, 10))
                        }
                        className="w-16 rounded-lg bg-surface-container-lowest px-2 py-1 text-center text-xs font-bold text-on-surface border border-surface-container-high/60 focus:outline-none focus:ring-1 focus:ring-primary"
                      />
                    </div>

                    <span className="w-20 text-right font-bold text-primary">
                      {formatMoney(lineTotal)}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleRemove(idx)}
                      className="rounded p-1 text-on-surface-variant hover:text-error transition-colors"
                      title="Quitar servicio"
                    >
                      <span className="material-symbols-outlined text-[18px]">delete</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-on-surface-variant italic">
            Sin servicios registrados
          </p>
        )}

        {error && (
          <p className="text-xs font-semibold text-error">{error}</p>
        )}

        {/* Boton Guardar servicios */}
        <div className="flex items-center justify-end pt-1">
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-on-primary shadow-xs hover:bg-primary/90 disabled:opacity-50 transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]">save</span>
            <span>{saving ? 'Guardando...' : 'Guardar servicios'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
