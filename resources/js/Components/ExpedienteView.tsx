import React, { useState } from 'react';
import { ClinicalPet, VaccineRecord, ClinicalEvolution, ParasiteTreatment } from '../types';
import { useRole } from '../auth/RoleContext';
import { RequirePermission } from '../auth/RequirePermission';

interface ExpedienteViewProps {
  currentPet: ClinicalPet;
  allPets: ClinicalPet[];
  onSelectPet: (petId: string) => void;
  vaccines: VaccineRecord[];
  evolutions: ClinicalEvolution[];
  parasitePlan: ParasiteTreatment[];
  onOpenEvolutionModal: () => void;
  onOpenPrescriptionModal: () => void;
  onOpenApplyDoseModal: () => void;
  onOpenScheduleModal: () => void;
  onOpenTriageModal: () => void;
  onOpenDocViewer: (title: string, type: 'pdf' | 'image', url?: string) => void;
  onOpenNotice: (title: string, desc: string) => void;
}

export const ExpedienteView: React.FC<ExpedienteViewProps> = ({
  currentPet,
  allPets,
  onSelectPet,
  vaccines,
  evolutions,
  parasitePlan,
  onOpenEvolutionModal,
  onOpenPrescriptionModal,
  onOpenApplyDoseModal,
  onOpenScheduleModal,
  onOpenTriageModal,
  onOpenDocViewer,
  onOpenNotice,
}) => {
  const [activeTab, setActiveTab] = useState<'vacunas' | 'evoluciones' | 'lab' | 'recetas' | 'cirugias'>('vacunas');
  const [showAllergyDetails, setShowAllergyDetails] = useState(false);
  const [showDoseHistory, setShowDoseHistory] = useState(false);
  const { can } = useRole();
  const hasClinicalView = can('clinical.view');

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadOfficialCard = () => {
    const cardData = `VETCARE OS - CARTILLA OFICIAL DE VACUNACIÓN E INMUNIZACIÓN
Expediente Nº: EXP-2024-${currentPet.id.toUpperCase()}
Mascota: ${currentPet.name} | Especie: ${currentPet.species} (${currentPet.breed})
Sexo: ${currentPet.gender} (${currentPet.neutered ? 'Castrado' : 'Entero'}) | Edad: ${currentPet.age} | Peso: ${currentPet.weight} kg
Microchip: ${currentPet.chipId} | Grupo Sanguíneo: ${currentPet.bloodType || 'N/A'}
Tutor: ${currentPet.tutor.name} (Tel: ${currentPet.tutor.phone})

ALERTAS SANITARIAS:
${currentPet.criticalAllergy ? `[ALERTA CRÍTICA]: ${currentPet.criticalAllergy.warningText}` : 'Sin alergias registradas.'}

HISTORIAL DE BIOLÓGICOS Y VACUNAS APLICADAS:
${vaccines.map((v) => `- ${v.name}: Aplicada ${v.appliedDate} (${v.lotNumber} - ${v.manufacturer}) | Próximo refuerzo: ${v.nextBoosterDate} [${v.status}]`).join('\n')}

PLAN DE DESPARASITACIÓN ACTIVO:
${parasitePlan.map((p) => `- ${p.type}: ${p.productName} | Última: ${p.lastDoseDate} | Próxima: ${p.nextRenewalDate}`).join('\n')}

Facultativo Responsable: Dra. Sarah Jenkins (COL-28091)
Fecha de emisión: 24 de Octubre de 2024
`;

    const blob = new Blob([cardData], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Cartilla_Oficial_${currentPet.name}_${currentPet.chipId}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col w-full gap-y-space-lg pb-space-2xl">
      {/* Patient Switcher strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none no-print">
        <span className="text-xs font-semibold text-outline uppercase tracking-wider whitespace-nowrap pl-1">
          Cambiar Paciente:
        </span>
        {allPets.map((pet) => (
          <button
            key={pet.id}
            onClick={() => onSelectPet(pet.id)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              currentPet.id === pet.id
                ? 'bg-primary text-on-primary shadow-xs'
                : 'bg-surface-container hover:bg-surface-container-high text-on-surface'
            }`}
          >
            <img src={pet.photoUrl} alt={pet.name} className="w-5 h-5 rounded-full object-cover" />
            <span>{pet.name}</span>
            <span className="text-[10px] opacity-80">({pet.breed.split(' ')[0]})</span>
          </button>
        ))}
      </div>

      {/* TOP SUMMARY & PATIENT HERO CARD */}
      <section className="w-full bg-surface-container-lowest rounded-xl p-space-lg shadow-sm border border-surface-container-high/60 relative overflow-hidden">
        {/* Ambient subtle background glow */}
        <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-primary-container/5 blur-3xl pointer-events-none"></div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-lg relative z-10">
          {/* Patient Bio & Avatar */}
          <div className="flex items-start sm:items-center gap-space-md">
            <div className="relative flex-shrink-0">
              <img
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl object-cover shadow-sm ring-2 ring-primary/20"
                src={currentPet.photoUrl}
                alt={currentPet.name}
              />
              <span className="absolute -bottom-1 -right-1 px-space-xs py-space-2xs rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm font-bold flex items-center gap-1 shadow-xs">
                <span className="w-2 h-2 rounded-full bg-secondary animate-pulse"></span>
                {currentPet.status}
              </span>
            </div>

            <div className="flex flex-col gap-space-2xs">
              <div className="flex flex-wrap items-center gap-space-xs">
                <h1 className="font-display-lg text-display-lg text-on-surface tracking-tight">
                  {currentPet.name}
                </h1>
                <span className="px-space-sm py-space-2xs rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-md text-label-md font-semibold">
                  {currentPet.breed}
                </span>
                <span className="px-space-sm py-space-2xs rounded-full bg-surface-container text-on-surface-variant font-label-md text-label-md">
                  {currentPet.gender} {currentPet.neutered ? 'Castrado' : 'Entero'}
                </span>
                <span className="px-space-sm py-space-2xs rounded-full bg-surface-container text-on-surface-variant font-label-md text-label-md">
                  {currentPet.age}
                </span>
              </div>

              {/* Micro-Vitals Strip */}
              <div className="flex flex-wrap items-center gap-x-space-md gap-y-space-xs text-on-surface-variant pt-space-xs">
                <div className="flex items-center gap-space-2xs">
                  <span className="material-symbols-outlined text-primary text-[18px]">scale</span>
                  <span className="font-body-sm text-body-sm">Peso:</span>
                  <span className="font-headline-sm text-headline-sm text-on-surface font-bold">
                    {currentPet.weight}{' '}
                    <span className="font-body-sm text-body-sm font-normal">kg</span>
                  </span>
                </div>
                <div className="flex items-center gap-space-2xs">
                  <span className="material-symbols-outlined text-primary text-[18px]">memory</span>
                  <span className="font-body-sm text-body-sm">Microchip:</span>
                  <span className="font-label-md text-label-md text-on-surface font-semibold tracking-wide">
                    {currentPet.chipId}
                  </span>
                </div>
                {currentPet.bloodType && (
                  <div className="flex items-center gap-space-2xs">
                    <span className="material-symbols-outlined text-primary text-[18px]">
                      bloodtype
                    </span>
                    <span className="font-body-sm text-body-sm">Grupo Sanguíneo:</span>
                    <span className="px-space-xs py-space-2xs rounded bg-surface-container-high font-label-sm text-label-sm text-on-surface font-bold">
                      {currentPet.bloodType}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Guardian & Quick Connect Card */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-space-md bg-surface-container-low p-space-md rounded-xl border border-surface-container-high/40">
            <div className="flex items-center gap-space-sm">
              <div className="w-12 h-12 rounded-full bg-primary-container/10 flex items-center justify-center text-primary flex-shrink-0">
                <span className="material-symbols-outlined text-[24px]">person</span>
              </div>
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-space-xs">
                  <span className="font-label-lg text-label-lg text-on-surface truncate">
                    {currentPet.tutor.name}
                  </span>
                  <span className="font-label-sm text-label-sm px-space-xs py-space-2xs bg-surface-container-highest rounded text-on-surface-variant font-semibold">
                    {currentPet.tutor.type}
                  </span>
                </div>
                <span className="font-body-sm text-body-sm text-on-surface-variant">
                  {currentPet.tutor.phone}
                </span>
                <span className="font-body-sm text-body-sm text-outline truncate">
                  {currentPet.tutor.email}
                </span>
              </div>
            </div>

            <div className="flex sm:flex-col gap-space-xs justify-end no-print">
              <a
                className="flex-1 sm:flex-none flex items-center justify-center gap-space-2xs px-space-sm py-space-xs bg-surface-container-lowest text-primary hover:bg-primary hover:text-on-primary transition-all rounded shadow-xs font-label-sm text-label-sm font-semibold border border-surface-container-high/40"
                href={`tel:${currentPet.tutor.phone}`}
              >
                <span className="material-symbols-outlined text-[16px]">call</span>
                <span>Llamar</span>
              </a>
              <a
                className="flex-1 sm:flex-none flex items-center justify-center gap-space-2xs px-space-sm py-space-xs bg-surface-container-lowest text-secondary hover:bg-secondary hover:text-on-secondary transition-all rounded shadow-xs font-label-sm text-label-sm font-semibold border border-surface-container-high/40"
                href={`https://wa.me/${currentPet.tutor.phone.replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="material-symbols-outlined text-[16px]">chat</span>
                <span>WhatsApp</span>
              </a>
              <button
                onClick={() =>
                  onOpenNotice(
                    `Aviso al Tutor: ${currentPet.tutor.name}`,
                    `Enviar recordatorio o notificación SMS/Email al tutor sobre la próxima cita de ${currentPet.name} (${currentPet.nextAppointment?.date || 'Pendiente'}).`
                  )
                }
                className="flex-1 sm:flex-none flex items-center justify-center gap-space-2xs px-space-sm py-space-xs bg-surface-container-lowest text-on-surface-variant hover:text-on-surface transition-all rounded shadow-xs font-label-sm text-label-sm font-semibold border border-surface-container-high/40 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">send</span>
                <span>Aviso</span>
              </button>
            </div>
          </div>
        </div>

        {/* Quick Clinical Action Bar */}
        <div className="mt-space-md pt-space-md flex flex-wrap items-center justify-between gap-space-sm border-t border-surface-container-high/40 no-print">
          <div className="flex flex-wrap items-center gap-space-xs">
            <RequirePermission permission="clinical.evolution.create">
              <button
                onClick={onOpenEvolutionModal}
                className="flex items-center gap-space-xs px-space-md py-space-sm rounded-lg bg-primary-container text-on-primary hover:bg-primary transition-colors font-label-md text-label-md font-semibold shadow-xs cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">clinical_notes</span>
                <span>+ Nueva Evolución Médica</span>
              </button>
            </RequirePermission>
            <RequirePermission permission="treatment.prescribe">
              <button
                onClick={onOpenPrescriptionModal}
                className="flex items-center gap-space-xs px-space-md py-space-sm rounded-lg bg-surface-container text-primary hover:bg-primary/10 transition-colors font-label-md text-label-md font-semibold cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">prescriptions</span>
                <span>+ Prescribir Receta Digital</span>
              </button>
            </RequirePermission>
            <RequirePermission permission="appointments.manage">
              <button
                onClick={onOpenScheduleModal}
                className="flex items-center gap-space-xs px-space-md py-space-sm rounded-lg bg-surface-container text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors font-label-md text-label-md font-semibold cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">calendar_add_on</span>
                <span>Citar a Revisión</span>
              </button>
            </RequirePermission>
            <RequirePermission permission="pets.manage">
              <button
                onClick={() =>
                  onOpenNotice(
                    `Editar Mascota: ${currentPet.name}`,
                    `Edición de identificación, microchip (${currentPet.chipId}) y datos censales de la mascota (RU-REC-04, RN-01).`
                  )
                }
                className="flex items-center gap-space-xs px-space-md py-space-sm rounded-lg bg-surface-container text-on-surface hover:bg-surface-container-high transition-colors font-label-md text-label-md font-semibold cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">edit</span>
                <span>Editar Mascota</span>
              </button>
            </RequirePermission>
          </div>

          <div className="flex items-center gap-space-xs">
            <RequirePermission permission="vaccines.certificate">
              <button
                onClick={handleDownloadOfficialCard}
                className="flex items-center gap-space-xs px-space-sm py-space-sm rounded text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors font-label-sm text-label-sm cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">download_for_offline</span>
                <span>Descargar Cartilla Oficial (PDF)</span>
              </button>
            </RequirePermission>
            <RequirePermission permission="prescription.print">
              <button
                onClick={handlePrint}
                className="flex items-center gap-space-xs px-space-sm py-space-sm rounded text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors font-label-sm text-label-sm cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">print</span>
                <span>Imprimir Historial</span>
              </button>
            </RequirePermission>
          </div>
        </div>
      </section>

      {/* RESTRICTED CLINICAL ACCESS BANNER OR FULL CLINICAL SECTIONS */}
      {!hasClinicalView ? (
        <section className="w-full rounded-xl bg-surface-container-low text-on-surface p-space-lg shadow-xs border border-surface-container-high/60 flex items-start gap-space-md animate-fade-in">
          <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center flex-shrink-0 shadow-xs">
            <span className="material-symbols-outlined text-[24px]">lock</span>
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="font-headline-sm text-headline-sm font-bold text-on-surface tracking-tight">
              Vista restringida: la historia clínica solo es accesible para el Médico Veterinario (RU-VET-01, RN-03)
            </h2>
            <p className="font-body-md text-body-md mt-space-2xs text-on-surface-variant">
              El rol actual tiene acceso a la identificación del paciente y datos del tutor, pero el historial clínico, notas de evolución, prescripciones y biológicos están reservados para el personal médico facultativo según la normativa clínica vigente.
            </p>
          </div>
        </section>
      ) : (
        <>
          {/* CRITICAL MEDICAL ALLERGY BANNER */}
          {currentPet.criticalAllergy ? (
            <section className="w-full rounded-xl bg-error-container text-on-error-container p-space-md shadow-xs border border-error/30 flex items-start gap-space-md animate-fade-in">
              <div className="w-10 h-10 rounded-full bg-error text-on-error flex items-center justify-center flex-shrink-0 shadow-xs">
                <span className="material-symbols-outlined text-[24px]">warning</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-space-xs flex-wrap">
                  <h2 className="font-headline-sm text-headline-sm font-bold text-on-error-container tracking-tight">
                    ALERGIA MEDICAMENTOSA CONOCIDA
                  </h2>
                  <span className="px-space-xs py-space-2xs bg-error text-on-error font-label-sm text-label-sm uppercase font-black tracking-wider rounded">
                    {currentPet.criticalAllergy.level}
                  </span>
                </div>
                <p className="font-body-md text-body-md mt-space-2xs text-on-error-container/90">
                  Sensibilidad severa a la <strong>penicilina y derivados betalactámicos</strong>.{' '}
                  <span className="underline decoration-error font-semibold">
                    NO administrar bajo ninguna circunstancia amoxicilina / ácido clavulánico
                  </span>
                  , ampicilina o cefalosporinas de primera generación.
                </p>
              </div>
              <button
                onClick={() => setShowAllergyDetails(true)}
                className="text-on-error-container/80 hover:text-on-error-container font-label-sm text-label-sm flex items-center gap-space-2xs px-space-xs py-space-2xs rounded hover:bg-error/10 cursor-pointer flex-shrink-0"
              >
                <span className="material-symbols-outlined text-[16px]">history</span>
                <span>Ver Reacción Previa</span>
              </button>
            </section>
          ) : (
            <section className="w-full rounded-xl bg-surface-container-low text-on-surface p-space-sm px-space-md shadow-xs border border-surface-container-high/40 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm">
                <span className="material-symbols-outlined text-secondary text-[20px]">
                  verified_user
                </span>
                <span className="font-semibold text-on-surface">Sin alergias críticas registradas</span>
                <span className="text-on-surface-variant text-xs">
                  • Protocolo anestésico estándar aplicable
                </span>
              </div>
              <RequirePermission permission="clinical.background.edit">
                <button
                  onClick={() =>
                    onOpenNotice(
                      'Añadir Alerta Médica',
                      'Puede registrar cualquier intolerancia farmacológica o alimentaria desde la pestaña de prescripciones.'
                    )
                  }
                  className="text-xs text-primary font-semibold hover:underline"
                >
                  + Registrar Alergia
                </button>
              </RequirePermission>
            </section>
          )}

      {/* NAVIGATION TABS */}
      <nav className="w-full flex items-center gap-space-xs overflow-x-auto pb-space-2xs scrollbar-none no-print">
        <button
          onClick={() => setActiveTab('vacunas')}
          className={`flex items-center gap-space-xs px-space-md py-space-sm rounded-lg font-label-lg text-label-lg font-semibold shadow-xs flex-shrink-0 transition-all cursor-pointer ${
            activeTab === 'vacunas'
              ? 'bg-primary-container text-on-primary'
              : 'bg-surface-container-lowest text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
          }`}
        >
          <span className="material-symbols-outlined text-[20px]">vaccines</span>
          <span>Plan Vacunal &amp; Inmunizaciones</span>
          <span className="w-2 h-2 rounded-full bg-secondary-container"></span>
        </button>

        <button
          onClick={() => setActiveTab('evoluciones')}
          className={`flex items-center gap-space-xs px-space-md py-space-sm rounded-lg font-label-lg text-label-lg flex-shrink-0 shadow-xs transition-all cursor-pointer ${
            activeTab === 'evoluciones'
              ? 'bg-primary-container text-on-primary font-semibold'
              : 'bg-surface-container-lowest text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
          }`}
        >
          <span className="material-symbols-outlined text-[20px]">clinical_notes</span>
          <span>Evoluciones &amp; Notas Médicas</span>
        </button>

        <button
          onClick={() => setActiveTab('lab')}
          className={`flex items-center gap-space-xs px-space-md py-space-sm rounded-lg font-label-lg text-label-lg flex-shrink-0 shadow-xs transition-all cursor-pointer ${
            activeTab === 'lab'
              ? 'bg-primary-container text-on-primary font-semibold'
              : 'bg-surface-container-lowest text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
          }`}
        >
          <span className="material-symbols-outlined text-[20px]">biotech</span>
          <span>Pruebas de Laboratorio &amp; RX</span>
        </button>

        <button
          onClick={() => setActiveTab('recetas')}
          className={`flex items-center gap-space-xs px-space-md py-space-sm rounded-lg font-label-lg text-label-lg flex-shrink-0 shadow-xs transition-all cursor-pointer ${
            activeTab === 'recetas'
              ? 'bg-primary-container text-on-primary font-semibold'
              : 'bg-surface-container-lowest text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
          }`}
        >
          <span className="material-symbols-outlined text-[20px]">medication</span>
          <span>Prescripciones &amp; Fármacos</span>
        </button>

        <button
          onClick={() => setActiveTab('cirugias')}
          className={`flex items-center gap-space-xs px-space-md py-space-sm rounded-lg font-label-lg text-label-lg flex-shrink-0 shadow-xs transition-all cursor-pointer ${
            activeTab === 'cirugias'
              ? 'bg-primary-container text-on-primary font-semibold'
              : 'bg-surface-container-lowest text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
          }`}
        >
          <span className="material-symbols-outlined text-[20px]">medical_services</span>
          <span>Cirugías &amp; Anestesias</span>
        </button>
      </nav>

      {/* TAB CONTENT: 1. PLAN VACUNAL (Default matching user design) */}
      {activeTab === 'vacunas' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg w-full items-start">
          {/* LEFT COLUMN: VACCINATION & PREVENTIVE MEDICINE (7 cols) */}
          <div className="lg:col-span-7 flex flex-col gap-space-lg w-full">
            {/* Vaccination Scheme Card */}
            <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm border border-surface-container-high/60 flex flex-col gap-space-md">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-space-sm">
                  <div className="w-10 h-10 rounded-lg bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center">
                    <span className="material-symbols-outlined text-[22px]">vaccines</span>
                  </div>
                  <div>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold">
                      Cartilla Oficial de Vacunación
                    </h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      Inmunizaciones registradas y calendario de refuerzos
                    </p>
                  </div>
                </div>
                <RequirePermission permission="vaccines.apply">
                  <button
                    onClick={onOpenApplyDoseModal}
                    className="flex items-center gap-space-xs px-space-sm py-space-xs rounded bg-surface-container-low text-primary hover:bg-primary-container hover:text-on-primary transition-colors font-label-sm text-label-sm font-semibold cursor-pointer border border-surface-container-high/40"
                  >
                    <span className="material-symbols-outlined text-[16px]">add_circle</span>
                    <span>Aplicar Dosis</span>
                  </button>
                </RequirePermission>
              </div>

              {/* Vaccine Table */}
              <div className="overflow-hidden rounded-lg bg-surface-container-low border border-surface-container-high/40">
                <div className="overflow-x-auto">
                  <table className="w-full text-left font-body-sm text-body-sm">
                    <thead className="bg-surface-container text-on-surface-variant font-label-sm text-label-sm uppercase">
                      <tr>
                        <th className="py-space-sm px-space-md">Biológico / Patología</th>
                        <th className="py-space-sm px-space-sm">Aplicada &amp; Lote</th>
                        <th className="py-space-sm px-space-sm">Próximo Refuerzo</th>
                        <th className="py-space-sm px-space-md text-right">Estado</th>
                      </tr>
                    </thead>
                    <tbody className="text-on-surface divide-y divide-surface-container-highest/20">
                      {vaccines.map((v) => (
                        <tr
                          key={v.id}
                          className={`transition-colors ${
                            v.status === 'Próxima fecha'
                              ? 'bg-surface-container-high/40 hover:bg-surface-container-lowest'
                              : 'hover:bg-surface-container-lowest'
                          }`}
                        >
                          <td className="py-space-md px-space-md align-top">
                            <div className="flex items-start gap-space-xs">
                              <span
                                className={`w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0 ${
                                  v.status === 'Próxima fecha'
                                    ? 'bg-[#f59e0b] animate-pulse'
                                    : 'bg-secondary'
                                }`}
                              ></span>
                              <div>
                                <span className="font-label-md text-label-md text-on-surface block font-bold">
                                  {v.name}
                                </span>
                                <span className="text-on-surface-variant font-body-sm text-body-sm">
                                  {v.diseases}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="py-space-md px-space-sm align-top">
                            <span
                              className={`font-label-md text-label-md font-semibold block ${
                                v.appliedDate === '- - -' ? 'text-outline' : 'text-on-surface'
                              }`}
                            >
                              {v.appliedDate}
                            </span>
                            <span className="font-label-sm text-label-sm text-outline">
                              {v.lotNumber} • {v.manufacturer}
                            </span>
                          </td>
                          <td className="py-space-md px-space-sm align-top">
                            <span className="font-label-md text-label-md font-semibold text-on-surface block">
                              {v.nextBoosterDate}
                            </span>
                            <span
                              className={`font-label-sm text-label-sm font-medium ${
                                v.status === 'Próxima fecha' ? 'text-[#b45309] font-bold' : 'text-secondary'
                              }`}
                            >
                              {v.nextBoosterCountdown}
                            </span>
                          </td>
                          <td className="py-space-md px-space-md align-top text-right">
                            {v.status === 'Completada' && (
                              <span className="inline-flex items-center gap-1 px-space-sm py-space-2xs rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm font-bold">
                                <span className="material-symbols-outlined text-[14px]">
                                  check_circle
                                </span>
                                Completada
                              </span>
                            )}
                            {v.status === 'Al día' && (
                              <span className="inline-flex items-center gap-1 px-space-sm py-space-2xs rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm font-bold">
                                <span className="material-symbols-outlined text-[14px]">
                                  verified
                                </span>
                                Al día
                              </span>
                            )}
                            {v.status === 'Próxima fecha' && (
                              <span className="inline-flex items-center gap-1 px-space-sm py-space-2xs rounded-full bg-[#fef3c7] text-[#92400e] font-label-sm text-label-sm font-bold">
                                <span className="material-symbols-outlined text-[14px]">
                                  schedule
                                </span>
                                Próxima fecha
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Inline Vaccination Status Indicator / Sparkline */}
              <div className="flex flex-col sm:flex-row items-center justify-between p-space-md rounded-lg bg-surface-container-low gap-space-md border border-surface-container-high/40">
                <div className="flex items-center gap-space-md w-full sm:w-auto">
                  <div className="relative w-16 h-16 flex items-center justify-center flex-shrink-0">
                    <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 36 36">
                      <path
                        className="text-surface-container-highest"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3.5"
                      ></path>
                      <path
                        className="text-primary-container"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none"
                        stroke="currentColor"
                        strokeDasharray={`${currentPet.vaccinationCoverage}, 100`}
                        strokeLinecap="round"
                        strokeWidth="3.5"
                      ></path>
                    </svg>
                    <span className="absolute font-numeric-metric text-label-lg font-bold text-on-surface">
                      {currentPet.vaccinationCoverage}%
                    </span>
                  </div>
                  <div>
                    <span className="font-label-lg text-label-lg text-on-surface block font-bold">
                      Cobertura Inmunológica Anual
                    </span>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">
                      3 de 4 pautas activas al 100% de eficacia
                    </span>
                  </div>
                </div>
                <RequirePermission permission="vaccines.certificate">
                  <button
                    onClick={() =>
                      onOpenDocViewer(
                        `Certificado Digital Inmunológico UE - ${currentPet.name}`,
                        'pdf'
                      )
                    }
                    className="w-full sm:w-auto px-space-md py-space-xs rounded bg-surface-container-lowest text-primary hover:bg-primary hover:text-on-primary transition-colors font-label-sm text-label-sm font-semibold shadow-xs text-center border border-surface-container-high/40 cursor-pointer"
                  >
                    Ver Certificado Digital UE
                  </button>
                </RequirePermission>
              </div>
            </div>

            {/* Parasite Control / Desparasitaciones Interna & Externa */}
            <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm border border-surface-container-high/60 flex flex-col gap-space-md">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-space-sm">
                  <div className="w-10 h-10 rounded-lg bg-secondary-container text-on-secondary-container flex items-center justify-center">
                    <span className="material-symbols-outlined text-[22px]">bug_report</span>
                  </div>
                  <div>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold">
                      Plan de Desparasitación
                    </h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      Protección endo y ectoparasitaria activa
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowDoseHistory(true)}
                  className="font-label-sm text-label-sm text-primary hover:underline font-semibold flex items-center gap-space-2xs cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">history</span>
                  <span>Historial de Dosis</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
                {parasitePlan.map((treatment, idx) => (
                  <div
                    key={idx}
                    className="p-space-md rounded-lg bg-surface-container-low flex flex-col justify-between gap-space-sm border border-surface-container-high/40"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline font-semibold">
                          {treatment.type}
                        </span>
                        <span className="px-space-xs py-space-2xs rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm font-bold">
                          {treatment.status}
                        </span>
                      </div>
                      <h4 className="font-headline-sm text-headline-sm text-on-surface font-bold mt-space-xs">
                        {treatment.productName}
                      </h4>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">
                        {treatment.activeIngredients}
                      </p>
                    </div>

                    <div className="pt-space-sm bg-surface-container-lowest/60 p-space-sm rounded-lg border border-surface-container-high/30">
                      <div className="flex justify-between font-body-sm text-body-sm">
                        <span className="text-on-surface-variant">Última toma:</span>
                        <span className="font-semibold text-on-surface">
                          {treatment.lastDoseDate}
                        </span>
                      </div>
                      <div className="flex justify-between font-body-sm text-body-sm mt-space-2xs">
                        <span className="text-on-surface-variant">Próxima renovación:</span>
                        <span className="font-bold text-primary">
                          {treatment.nextRenewalDate} (En {treatment.countdownDays} días)
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: CLINICAL EVOLUTIONS & DOCTOR NOTES (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-space-lg w-full">
            {/* Evolution Timeline Container */}
            <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm border border-surface-container-high/60 flex flex-col gap-space-md">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-space-sm">
                  <div className="w-10 h-10 rounded-lg bg-primary-container text-on-primary flex items-center justify-center">
                    <span className="material-symbols-outlined text-[22px]">history_edu</span>
                  </div>
                  <div>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold">
                      Historial de Consultas &amp; Notas
                    </h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      Evolución cronológica facultativa
                    </p>
                  </div>
                </div>
                <span className="font-label-sm text-label-sm bg-surface-container px-space-xs py-space-2xs rounded text-on-surface-variant font-semibold">
                  {evolutions.length} Entradas
                </span>
              </div>

              {/* Chronological Cards */}
              <div className="flex flex-col gap-space-md mt-space-xs">
                {evolutions.map((evo) => (
                  <article
                    key={evo.id}
                    className="p-space-md rounded-xl bg-surface-container-low hover:bg-surface-container/70 transition-all flex flex-col gap-space-sm relative border border-surface-container-high/40"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-space-xs">
                        <span className="w-2.5 h-2.5 rounded-full bg-primary flex-shrink-0"></span>
                        <time className="font-label-lg text-label-lg text-on-surface font-bold">
                          {evo.dateTime}
                        </time>
                      </div>
                      <span className="px-space-xs py-space-2xs rounded bg-surface-container-highest text-on-surface font-label-sm text-label-sm font-semibold">
                        {evo.type}
                      </span>
                    </div>

                    {/* Doctor Signer */}
                    <div className="flex items-center gap-space-xs text-on-surface-variant">
                      <span className="material-symbols-outlined text-[18px] text-primary">
                        stethoscope
                      </span>
                      <span className="font-label-md text-label-md text-on-surface font-semibold">
                        {evo.doctorName}
                      </span>
                      <span className="font-body-sm text-body-sm text-outline">
                        • {evo.doctorLicense}
                      </span>
                    </div>

                    {/* Vitals Grid */}
                    <div className="grid grid-cols-3 gap-space-xs bg-surface-container-lowest p-space-xs rounded-lg text-center border border-surface-container-high/30">
                      <div className="flex flex-col">
                        <span className="font-label-sm text-label-sm text-outline">Tª Corporal</span>
                        <span className="font-label-lg text-label-lg text-on-surface font-bold">
                          {evo.vitals.temperature} °C
                        </span>
                      </div>
                      <div className="flex flex-col">
                        <span className="font-label-sm text-label-sm text-outline">
                          Frec. Cardíaca
                        </span>
                        <span className="font-label-lg text-label-lg text-on-surface font-bold">
                          {evo.vitals.heartRate} lpm
                        </span>
                      </div>
                      <div className="flex flex-col">
                        <span className="font-label-sm text-label-sm text-outline">
                          {evo.vitals.respiratoryRate ? 'Frec. Resp.' : 'Peso'}
                        </span>
                        <span className="font-label-lg text-label-lg text-on-surface font-bold">
                          {evo.vitals.respiratoryRate
                            ? `${evo.vitals.respiratoryRate} rpm`
                            : `${evo.vitals.weight} kg`}
                        </span>
                      </div>
                    </div>

                    {/* Anamnesis & Diagnosis Details */}
                    <div className="flex flex-col gap-space-xs font-body-sm text-body-sm text-on-surface-variant">
                      <p>
                        <strong className="text-on-surface">Anamnesis:</strong> {evo.anamnesis}
                      </p>
                      <p>
                        <strong className="text-on-surface">Exploración:</strong> {evo.examination}
                      </p>
                      <p>
                        <strong className="text-on-surface">Diagnóstico:</strong> {evo.diagnosis}
                      </p>
                      <p>
                        <strong className="text-on-surface">Plan Terapéutico:</strong>{' '}
                        {evo.therapeuticPlan}
                      </p>
                    </div>

                    {/* Attachments (Digital X-Ray thumbnail & blood panel) */}
                    {evo.attachments && evo.attachments.length > 0 && (
                      <div className="pt-space-xs">
                        <span className="font-label-sm text-label-sm text-outline block mb-space-xs font-semibold">
                          Documentos &amp; Placas Adjuntas:
                        </span>
                        <div className="grid grid-cols-2 gap-space-xs">
                          {evo.attachments.map((att, attIdx) => (
                            <RequirePermission key={attIdx} permission="clinical.attachments">
                              <div
                                onClick={() =>
                                  onOpenDocViewer(
                                    att.name,
                                    att.type,
                                    att.previewUrl
                                  )
                                }
                                className="flex items-center gap-space-xs p-space-xs rounded-lg bg-surface-container-lowest hover:bg-surface-container-high transition-colors cursor-pointer group border border-surface-container-high/40"
                              >
                                {att.type === 'image' && att.previewUrl ? (
                                  <img
                                    className="w-10 h-10 rounded object-cover flex-shrink-0"
                                    src={att.previewUrl}
                                    alt={att.name}
                                  />
                                ) : (
                                  <div className="w-10 h-10 rounded bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center flex-shrink-0">
                                    <span className="material-symbols-outlined text-[20px]">
                                      picture_as_pdf
                                    </span>
                                  </div>
                                )}
                                <div className="flex flex-col min-w-0">
                                  <span className="font-label-sm text-label-sm text-on-surface font-semibold truncate group-hover:text-primary">
                                    {att.name}
                                  </span>
                                  <span className="font-body-sm text-body-sm text-outline text-[11px]">
                                    {att.size} • {att.format}
                                  </span>
                                </div>
                              </div>
                            </RequirePermission>
                          ))}
                        </div>
                      </div>
                    )}
                  </article>
                ))}
              </div>

              <button
                onClick={() =>
                  onOpenNotice(
                    'Consultas Anteriores Cargadas',
                    'Se han sincronizado 16 registros previos del archivo histórico de 2023: Profilaxis bucodental, cirugía de esterilización electiva y controles de crecimiento.'
                  )
                }
                className="w-full py-space-sm rounded bg-surface-container hover:bg-surface-container-high transition-colors text-primary font-label-md text-label-md font-semibold text-center mt-space-xs cursor-pointer"
              >
                Cargar Consultas Anteriores (Año 2023 - 2024)
              </button>
            </div>

            {/* Quick Emergency Protocol Guidance widget */}
            <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm border border-surface-container-high/60 flex items-center justify-between">
              <div className="flex items-center gap-space-sm">
                <div className="w-9 h-9 rounded-full bg-surface-container flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined text-[20px]">emergency</span>
                </div>
                <div>
                  <span className="font-label-md text-label-md text-on-surface block font-bold">
                    Protocolo de Choque &amp; Triage
                  </span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    Vía EV periférica lista • Catéter 18G
                  </span>
                </div>
              </div>
              <RequirePermission permission="clinical.consult.create">
                <button
                  onClick={onOpenTriageModal}
                  className="font-label-sm text-label-sm px-space-sm py-space-xs rounded bg-surface-container-low text-primary hover:bg-primary hover:text-on-primary transition-colors font-semibold border border-surface-container-high/40 cursor-pointer"
                >
                  Abrir Ficha Triage
                </button>
              </RequirePermission>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: 2. EVOLUCIONES & NOTAS */}
      {activeTab === 'evoluciones' && (
        <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm border border-surface-container-high/60 flex flex-col gap-space-md">
          <div className="flex items-center justify-between">
            <h3 className="font-headline-md font-bold text-on-surface">
              Histórico Integral de Evoluciones Clínicas
            </h3>
            <RequirePermission permission="clinical.evolution.create">
              <button
                onClick={onOpenEvolutionModal}
                className="flex items-center gap-2 px-4 py-2 bg-primary text-on-primary rounded-lg font-semibold text-sm hover:bg-primary-container transition-colors shadow-xs"
              >
                <span className="material-symbols-outlined text-[18px]">add_circle</span>
                <span>+ Añadir Entrada de Evolución</span>
              </button>
            </RequirePermission>
          </div>
          <div className="space-y-4">
            {evolutions.map((evo) => (
              <div
                key={evo.id}
                className="p-5 rounded-xl bg-surface-container-low border border-surface-container-high/50 flex flex-col gap-3"
              >
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-primary"></span>
                    <span className="font-bold text-on-surface text-base">{evo.dateTime}</span>
                  </div>
                  <span className="px-3 py-1 bg-surface-container rounded-full text-xs font-semibold text-primary">
                    {evo.type}
                  </span>
                </div>
                <div className="text-xs text-on-surface-variant">
                  Facultativo:{' '}
                  <strong className="text-on-surface">{evo.doctorName}</strong> ({evo.doctorLicense})
                </div>
                <div className="grid grid-cols-3 gap-2 bg-surface-container-lowest p-3 rounded-lg text-center">
                  <div>
                    <span className="text-xs text-outline block">Temperatura</span>
                    <span className="font-bold text-sm">{evo.vitals.temperature} °C</span>
                  </div>
                  <div>
                    <span className="text-xs text-outline block">Frecuencia Cardíaca</span>
                    <span className="font-bold text-sm">{evo.vitals.heartRate} lpm</span>
                  </div>
                  <div>
                    <span className="text-xs text-outline block">Frec. Respiratoria / Peso</span>
                    <span className="font-bold text-sm">
                      {evo.vitals.respiratoryRate
                        ? `${evo.vitals.respiratoryRate} rpm`
                        : `${evo.vitals.weight} kg`}
                    </span>
                  </div>
                </div>
                <div className="space-y-1.5 text-sm text-on-surface-variant">
                  <p>
                    <strong className="text-on-surface">Anamnesis:</strong> {evo.anamnesis}
                  </p>
                  <p>
                    <strong className="text-on-surface">Exploración Clínica:</strong>{' '}
                    {evo.examination}
                  </p>
                  <p>
                    <strong className="text-on-surface">Juicio Diagnóstico:</strong> {evo.diagnosis}
                  </p>
                  <p>
                    <strong className="text-on-surface">Plan Farmacológico y Terapéutico:</strong>{' '}
                    {evo.therapeuticPlan}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB CONTENT: 3. LABORATORIO & RX */}
      {activeTab === 'lab' && (
        <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm border border-surface-container-high/60 flex flex-col gap-space-md">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-headline-md font-bold text-on-surface">
                Pruebas Diagnósticas de Imagen &amp; Bioquímica
              </h3>
              <p className="text-sm text-on-surface-variant">
                Radiografías digitales DICOM, hematologías y ecografías
              </p>
            </div>
            <RequirePermission permission="clinical.attachments">
              <button
                onClick={() =>
                  onOpenNotice(
                    'Cargar Estudio Diagnóstico',
                    'Puede subir placas radiológicas DICOM (.dcm), informes PDF de laboratorios IDEXX/Antech o capturas ecográficas.'
                  )
                }
                className="px-3.5 py-2 bg-surface-container hover:bg-surface-container-high rounded-lg font-semibold text-xs text-primary flex items-center gap-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">cloud_upload</span>
                <span>+ Subir Estudio</span>
              </button>
            </RequirePermission>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div
              onClick={() =>
                onOpenDocViewer(
                  'RX Pelvis Ventrodorsal - Bruno',
                  'image',
                  'https://lh3.googleusercontent.com/aida-public/AB6AXuB1_AnTYN_lo7fdNLzXNp2EEym82anDKledsZQsqZNHOVmonWWhARLwhEq84tCA_B-TYKwpq-b5TIO2XsAjCwGn9Ssl07OXWQCvDFCe9T5IuW5S97xbE6SRI7bpJYznuEodxuFIMhJq7pSbloanF3w8irRPkGWclZwXWiDBAhSV0BWSiriKvnTFelHmW0BUpHMkeXwe2zlNgsMLUP0u2EFCyOX7wepdDSasFGaQiQWveJ7M4vvXD5K1'
                )
              }
              className="p-4 rounded-xl bg-surface-container-low border border-surface-container-high/50 cursor-pointer hover:bg-surface-container transition-all flex flex-col gap-3 group"
            >
              <img
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuB1_AnTYN_lo7fdNLzXNp2EEym82anDKledsZQsqZNHOVmonWWhARLwhEq84tCA_B-TYKwpq-b5TIO2XsAjCwGn9Ssl07OXWQCvDFCe9T5IuW5S97xbE6SRI7bpJYznuEodxuFIMhJq7pSbloanF3w8irRPkGWclZwXWiDBAhSV0BWSiriKvnTFelHmW0BUpHMkeXwe2zlNgsMLUP0u2EFCyOX7wepdDSasFGaQiQWveJ7M4vvXD5K1"
                alt="Radiografia Pelvis"
                className="w-full h-48 object-cover rounded-lg group-hover:scale-[1.01] transition-transform"
              />
              <div className="flex justify-between items-center">
                <div>
                  <h4 className="font-bold text-sm text-on-surface group-hover:text-primary">
                    RX_Pelvis_Ventrodorsal.dcm
                  </h4>
                  <p className="text-xs text-on-surface-variant">
                    15 Octubre 2024 • Proyección Simétrica Cadera
                  </p>
                </div>
                <span className="px-2 py-1 rounded bg-surface-container-lowest text-xs font-bold text-primary">
                  Ver Radiografía
                </span>
              </div>
            </div>

            <div
              onClick={() =>
                onOpenDocViewer(
                  'Informe Hematológico Completo - IDEXX Lab',
                  'pdf'
                )
              }
              className="p-4 rounded-xl bg-surface-container-low border border-surface-container-high/50 cursor-pointer hover:bg-surface-container transition-all flex flex-col justify-between group"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center flex-shrink-0">
                  <span className="material-symbols-outlined text-[28px]">picture_as_pdf</span>
                </div>
                <div>
                  <h4 className="font-bold text-sm text-on-surface group-hover:text-primary">
                    Analitica_Hematologia_Bioquimica.pdf
                  </h4>
                  <p className="text-xs text-on-surface-variant">
                    15 Octubre 2024 • Laboratorio Central IDEXX
                  </p>
                </div>
              </div>
              <div className="p-3 bg-surface-container-lowest rounded-lg my-3 space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-outline">Hematocrito (HTO):</span>
                  <span className="font-bold text-on-surface">45.2% (Rango: 37-55%)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-outline">Leucocitos totales:</span>
                  <span className="font-bold text-on-surface">9.8 x10³/µL (Normal)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-outline">Plaquetas:</span>
                  <span className="font-bold text-on-surface">310 x10³/µL (Normal)</span>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold text-secondary">
                  Validado por IDEXX VetLab
                </span>
                <span className="px-2 py-1 rounded bg-surface-container-lowest text-xs font-bold text-primary">
                  Abrir Informe
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: 4. PRESCRIPCIONES */}
      {activeTab === 'recetas' && (
        <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm border border-surface-container-high/60 flex flex-col gap-space-md">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-headline-md font-bold text-on-surface">
                Prescripciones Digitales &amp; Fármacos Activos
              </h3>
              <p className="text-sm text-on-surface-variant">
                Recetas electrónicas emitidas conforme al Reglamento UE 2019/6
              </p>
            </div>
            <RequirePermission permission="treatment.prescribe">
              <button
                onClick={onOpenPrescriptionModal}
                className="px-4 py-2 bg-primary text-on-primary rounded-lg font-semibold text-sm hover:bg-primary-container transition-colors shadow-xs"
              >
                + Nueva Receta Oficial
              </button>
            </RequirePermission>
          </div>

          <div className="space-y-3">
            <div className="p-4 rounded-xl bg-surface-container-low border border-surface-container-high/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-secondary-container text-on-secondary-container flex items-center justify-center font-bold">
                  Rx
                </div>
                <div>
                  <h4 className="font-bold text-sm text-on-surface">
                    Cimalgex 80mg (Cimicoxib) - 1 Blíster x8
                  </h4>
                  <p className="text-xs text-on-surface-variant">
                    Pauta: 1 comprimido diario cada 24 horas con comida durante 5 días.
                  </p>
                  <span className="text-[11px] text-outline">
                    Prescrito por Dra. Sarah Jenkins • Receta Nº: REC-2024-8812
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-container text-xs font-bold">
                  Activa (Día 3/5)
                </span>
                <RequirePermission permission="prescription.print">
                  <button
                    onClick={() =>
                      onOpenNotice(
                        'Receta Digital Oficial',
                        'Receta oficial validada con firma digital criptográfica de la Dra. Sarah Jenkins (COL-28091). Conforme a la base de datos nacional PRESVET.'
                      )
                    }
                    className="px-3 py-1.5 rounded-lg bg-surface-container text-primary font-semibold text-xs hover:bg-surface-container-high"
                  >
                    Descargar PDF
                  </button>
                </RequirePermission>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: 5. CIRUGÍAS & ANESTESIAS */}
      {activeTab === 'cirugias' && (
        <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm border border-surface-container-high/60 flex flex-col gap-space-md">
          <div className="flex items-center justify-between">
            <h3 className="font-headline-md font-bold text-on-surface">
              Historial Quirúrgico &amp; Anestésico
            </h3>
            <RequirePermission permission="clinical.consult.create">
              <button
                onClick={() =>
                  onOpenNotice(
                    'Programar Intervención Quirúrgica',
                    'Se requiere ayuno de 8 horas para sólidos y 2 horas para líquidos antes de cualquier anestesia general inhalatoria.'
                  )
                }
                className="px-4 py-2 bg-surface-container hover:bg-surface-container-high text-primary rounded-lg font-semibold text-xs"
              >
                + Programar Cirugía
              </button>
            </RequirePermission>
          </div>
          <div className="p-4 rounded-xl bg-surface-container-low border border-surface-container-high/50 space-y-2">
            <div className="flex justify-between items-center">
              <span className="font-bold text-sm text-on-surface">
                Orquiectomía Bilateral Escrotal (Castración)
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-surface-container-highest text-xs font-semibold">
                14/10/2021 • Concluida sin incidencias
              </span>
            </div>
            <p className="text-xs text-on-surface-variant">
              Cirujano: Dr. Marco Silva • Anestesióloga: Dra. Sarah Jenkins • Protocolo Isoflurano +
              Metadona + Meloxicam. Recuperación post-anestésica inmediata en box de hospitalización.
            </p>
          </div>
        </div>
      )}
        </>
      )}

      {/* MODAL: VER REACCIÓN PREVIA ALERGIA */}
      {showAllergyDetails && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-surface-container-high relative">
            <div className="flex items-center justify-between pb-3 border-b border-surface-container-high/60">
              <div className="flex items-center gap-2 text-error">
                <span className="material-symbols-outlined text-[24px]">warning</span>
                <h3 className="font-bold text-base text-on-surface">
                  Expediente de Reacción Anafiláctica Previa
                </h3>
              </div>
              <button
                onClick={() => setShowAllergyDetails(false)}
                className="p-1 rounded-full hover:bg-surface-container text-outline"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="py-4 space-y-3 text-sm text-on-surface">
              <div className="p-3 rounded-lg bg-error-container text-on-error-container font-semibold text-xs">
                FÁRMACOS CONTRAINDICADOS ABSOLUTOS: Amoxicilina, Ácido Clavulánico, Ampicilina,
                Cefalexina, Cefazolina y derivados betalactámicos.
              </div>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                {currentPet.criticalAllergy?.historyText ||
                  'Episodio agudo registrado previamente en el sistema clínico veterinario central.'}
              </p>
              <div className="p-3 rounded-lg bg-surface-container-low text-xs space-y-1">
                <div className="font-semibold text-on-surface">Alternativas Terapéuticas Seguras:</div>
                <div className="text-on-surface-variant">
                  Para cobertura antimicrobiana en este paciente, utilizar estrictamente:{' '}
                  <strong>Fluoroquinolonas (Marbofloxacino, Enrofloxacino)</strong> o{' '}
                  <strong>Lincosamidas (Clindamicina)</strong>.
                </div>
              </div>
            </div>
            <div className="pt-3 border-t border-surface-container-high/60 flex justify-end">
              <button
                onClick={() => setShowAllergyDetails(false)}
                className="px-4 py-2 rounded-lg bg-primary text-on-primary font-semibold text-xs hover:bg-primary-container"
              >
                Entendido y Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: HISTORIAL DE DOSIS DESPARASITACIÓN */}
      {showDoseHistory && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-surface-container-high relative">
            <div className="flex items-center justify-between pb-3 border-b border-surface-container-high/60">
              <div className="flex items-center gap-2 text-primary">
                <span className="material-symbols-outlined text-[24px]">history</span>
                <h3 className="font-bold text-base text-on-surface">
                  Histórico de Desparasitaciones - {currentPet.name}
                </h3>
              </div>
              <button
                onClick={() => setShowDoseHistory(false)}
                className="p-1 rounded-full hover:bg-surface-container text-outline"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="py-4 space-y-3 text-xs">
              <div className="p-3 rounded-lg bg-surface-container-low flex justify-between items-center">
                <div>
                  <span className="font-bold text-on-surface block">
                    Bravecto 1000mg (Comprimido)
                  </span>
                  <span className="text-outline">Toma: 18/08/2024 • Administrado en clínica</span>
                </div>
                <span className="text-secondary font-bold">Activo</span>
              </div>
              <div className="p-3 rounded-lg bg-surface-container-low flex justify-between items-center">
                <div>
                  <span className="font-bold text-on-surface block">
                    Bravecto 1000mg (Comprimido)
                  </span>
                  <span className="text-outline">Toma: 15/05/2024 • Administrado por tutor</span>
                </div>
                <span className="text-outline">Concluido</span>
              </div>
              <div className="p-3 rounded-lg bg-surface-container-low flex justify-between items-center">
                <div>
                  <span className="font-bold text-on-surface block">
                    Milbemax Perros Grandes
                  </span>
                  <span className="text-outline">Toma: 15/09/2024 • Administrado en clínica</span>
                </div>
                <span className="text-secondary font-bold">Activo</span>
              </div>
            </div>
            <div className="pt-3 border-t border-surface-container-high/60 flex justify-end">
              <button
                onClick={() => setShowDoseHistory(false)}
                className="px-4 py-2 rounded-lg bg-primary text-on-primary font-semibold text-xs hover:bg-primary-container"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
