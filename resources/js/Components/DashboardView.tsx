import React, { useState } from 'react';
import { LegacyAppointment, ClinicalPet } from '../types';
import { RequirePermission } from '../auth/RequirePermission';

interface DashboardViewProps {
  appointments: LegacyAppointment[];
  allPets: ClinicalPet[];
  onSelectPet: (petId: string) => void;
  onOpenNewAppointment: () => void;
  onOpenPrescription: (petId?: string) => void;
  onOpenEvolution: (petId?: string) => void;
  onOpenReorder: () => void;
  onOpenDocViewer: (title: string, type: 'pdf' | 'image', url?: string) => void;
  onOpenNotice: (title: string, desc: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  appointments,
  onSelectPet,
  onOpenNewAppointment,
  onOpenPrescription,
  onOpenEvolution,
  onOpenReorder,
  onOpenDocViewer,
  onOpenNotice,
}) => {
  const [filterStatus, setFilterStatus] = useState<string>('Todos');
  const [selectedCalendarDay, setSelectedCalendarDay] = useState<number>(24);
  const [selectedBox, setSelectedBox] = useState<string | null>(null);

  const filteredAppointments = appointments.filter((apt) => {
    if (filterStatus === 'Todos') return true;
    return apt.status === filterStatus;
  });

  const exportDailyReport = () => {
    const reportContent = `REPORTE DIARIO CLÍNICO - VETCARE OS
Fecha: 24 de Octubre de 2024
Sede: Sede Norte (Quirófano)
Facultativo Responsable: Dra. Sarah Jenkins (COL-28091)

MÉTRICAS:
- Citas Programadas: 28 (18 completadas - 64%)
- En Sala de Espera: 4 pacientes
- Hospitalizados: 7 mascotas (5 caninos, 2 felinos)
- Urgencias / Quirófano: 2 intervenciones en curso

FLUJO DE CITAS REGISTRADAS:
${appointments.map((a) => `${a.time} | ${a.petName} (${a.petSpecies}) | Tutor: ${a.tutorName} | Motivo: ${a.reason} | Estado: ${a.status} | Asignado: ${a.doctorName}`).join('\n')}

ALERTAS ACTIVAS:
- Alerta Farmacia: Vacuna Felina Triple en stock crítico (3 unidades)
- Laboratorio: Resultados hematológicos de Bruno (Boxer) listos
`;

    const blob = new Blob([reportContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Reporte_Diario_VetCare_${new Date().toISOString().split('T')[0]}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col w-full pb-space-2xl">
      {/* Top Bar / Context Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-md mb-space-lg">
        <div>
          <div className="flex items-center gap-space-xs mb-space-2xs">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary font-bold">
              Resumen de Operaciones Clínicas
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
            <span className="font-label-sm text-label-sm text-outline font-medium">
              Sincronizado en tiempo real
            </span>
          </div>
          <h1 className="font-display-lg text-display-lg text-on-surface">Panel Clínico General</h1>
          <p className="font-body-md text-body-md text-on-surface-variant flex items-center gap-space-xs mt-space-2xs">
            <span className="material-symbols-outlined text-[18px] text-primary">
              calendar_today
            </span>
            <span>Jueves, 24 de Octubre de 2024</span>
            <span className="text-outline-variant">•</span>
            <span className="material-symbols-outlined text-[18px] text-primary">stethoscope</span>
            <span className="font-semibold text-on-surface">
              Turno Activo: Dra. Sarah Jenkins (Box 2)
            </span>
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-space-sm flex-wrap">
          <button
            onClick={exportDailyReport}
            className="inline-flex items-center gap-space-xs px-space-md py-space-sm rounded-xl bg-surface-container text-on-surface font-label-md text-label-md hover:bg-surface-container-high transition-colors shadow-xs cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">download</span>
            <span>Exportar Reporte Diario</span>
          </button>
          <RequirePermission permission="appointments.manage">
            <button
              onClick={onOpenNewAppointment}
              className="inline-flex items-center gap-space-xs px-space-md py-space-sm rounded-xl bg-primary text-on-primary font-label-md text-label-md hover:bg-primary-container transition-colors shadow-sm cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">add_circle</span>
              <span>Nueva Cita</span>
            </button>
          </RequirePermission>
        </div>
      </div>

      {/* KPI Metrics Grid (4 items) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md mb-space-xl">
        {/* Card 1: Citas Hoy */}
        <div className="relative overflow-hidden bg-surface-container-lowest rounded-xl p-space-md shadow-xs border border-surface-container-high/40 flex flex-col justify-between">
          <div className="flex items-start justify-between mb-space-sm">
            <div>
              <span className="font-label-md text-label-md text-on-surface-variant block">
                Citas Programadas
              </span>
              <div className="flex items-baseline gap-space-xs mt-space-2xs">
                <span className="font-display-lg text-display-lg text-on-surface font-bold">28</span>
                <span className="font-label-sm text-label-sm font-semibold text-secondary flex items-center">
                  <span className="material-symbols-outlined text-[14px]">trending_up</span> +12%
                </span>
              </div>
            </div>
            <div className="p-space-sm rounded-xl bg-tertiary-fixed text-on-tertiary-fixed">
              <span className="material-symbols-outlined text-[24px]">event_available</span>
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between text-label-sm font-label-sm text-on-surface-variant mb-space-2xs">
              <span>18 completadas</span>
              <span className="font-semibold text-primary">64%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-surface-container overflow-hidden">
              <div className="h-full rounded-full bg-primary" style={{ width: '64%' }}></div>
            </div>
          </div>
        </div>

        {/* Card 2: En Sala de Espera */}
        <div className="relative overflow-hidden bg-surface-container-lowest rounded-xl p-space-md shadow-xs border border-surface-container-high/40 flex flex-col justify-between">
          <div className="flex items-start justify-between mb-space-sm">
            <div>
              <span className="font-label-md text-label-md text-on-surface-variant block">
                En Sala de Espera
              </span>
              <div className="flex items-baseline gap-space-xs mt-space-2xs">
                <span className="font-display-lg text-display-lg text-on-surface font-bold">4</span>
                <span className="font-body-md text-body-md text-on-surface-variant">pacientes</span>
              </div>
            </div>
            <div className="p-space-sm rounded-xl bg-secondary-container text-on-secondary-container">
              <span className="material-symbols-outlined text-[24px]">schedule</span>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm text-on-surface-variant">
              T. medio espera: <strong className="text-on-surface">9 min</strong>
            </span>
            <span className="px-space-xs py-space-2xs rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-sm text-label-sm font-semibold flex items-center gap-space-2xs">
              <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
              Atención fluida
            </span>
          </div>
        </div>

        {/* Card 3: Hospitalizados */}
        <div className="relative overflow-hidden bg-surface-container-lowest rounded-xl p-space-md shadow-xs border border-surface-container-high/40 flex flex-col justify-between">
          <div className="flex items-start justify-between mb-space-sm">
            <div>
              <span className="font-label-md text-label-md text-on-surface-variant block">
                Hospitalizados
              </span>
              <div className="flex items-baseline gap-space-xs mt-space-2xs">
                <span className="font-display-lg text-display-lg text-on-surface font-bold">7</span>
                <span className="font-body-md text-body-md text-on-surface-variant">mascotas</span>
              </div>
            </div>
            <div className="p-space-sm rounded-xl bg-surface-container-high text-primary">
              <span className="material-symbols-outlined text-[24px]">vital_signs</span>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm text-on-surface-variant">
              Box 1 al 7 ocupados
            </span>
            <span className="px-space-xs py-space-2xs rounded-full bg-surface-container-highest text-on-surface font-label-sm text-label-sm font-medium">
              5 caninos • 2 felinos
            </span>
          </div>
        </div>

        {/* Card 4: Urgencias & Cirugías */}
        <div className="relative overflow-hidden bg-surface-container-lowest rounded-xl p-space-md shadow-xs border border-surface-container-high/40 flex flex-col justify-between">
          <div className="flex items-start justify-between mb-space-sm">
            <div>
              <span className="font-label-md text-label-md text-on-surface-variant block">
                Urgencias &amp; Quirófano
              </span>
              <div className="flex items-baseline gap-space-xs mt-space-2xs">
                <span className="font-display-lg text-display-lg text-error font-bold">2</span>
                <span className="font-body-md text-body-md text-error">en curso</span>
              </div>
            </div>
            <div className="p-space-sm rounded-xl bg-error-container text-on-error-container">
              <span className="material-symbols-outlined text-[24px]">emergency</span>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm text-on-surface-variant">
              1 Traumatología + 1 Pre-quir.
            </span>
            <span className="px-space-xs py-space-2xs rounded-full bg-error-container text-on-error-container font-label-sm text-label-sm font-bold animate-pulse">
              Alerta activa
            </span>
          </div>
        </div>
      </div>

      {/* Main Content 2-Column Bento Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
        {/* LEFT COLUMN (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-space-lg min-w-0">
          {/* Box 2 Active Immediate Consultation Spotlight Card */}
          <div className="relative overflow-hidden rounded-xl bg-surface-container-lowest p-space-lg shadow-sm border border-surface-container-high/60">
            <div className="absolute top-0 left-0 bottom-0 w-2 bg-primary"></div>
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-space-md mb-space-md pl-space-xs">
              <div className="flex items-center gap-space-sm">
                <div className="px-space-sm py-space-2xs rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm font-bold flex items-center gap-space-2xs uppercase tracking-wide">
                  <span className="w-2 h-2 rounded-full bg-secondary animate-ping"></span>
                  Consulta Inmediata • Box 2
                </div>
                <span className="font-label-sm text-label-sm text-on-surface-variant">
                  Llegada: 10:15 AM (En espera 7 min)
                </span>
              </div>
              <span className="font-label-sm text-label-sm px-space-sm py-space-2xs rounded-lg bg-surface-container-low text-on-surface font-medium border border-surface-container-high/40">
                Turno Asignado: #042
              </span>
            </div>

            <div className="flex flex-col md:flex-row gap-space-md items-start justify-between pl-space-xs">
              {/* Patient Identity */}
              <div className="flex items-center gap-space-md">
                <div className="relative cursor-pointer" onClick={() => onSelectPet('pet-max')}>
                  <img
                    className="w-20 h-20 rounded-xl object-cover shadow-sm ring-2 ring-primary-fixed"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuD8fdCxFYVVg6pqgLh6uztUnMojZJL_WBErYWyvFgot1_Z1b3XuPv7A9VZSlmFTwcxFVoLzFK6fBMcl57oZDCMEP3BChn7tyOd9NjnVQ_ALKpqmnugscnHnmFLGb4-ucEEjmQSpH4f_aacV3ZCtbM_9JO89hvWUf5ty5r9VcJLThMQ4myjmqntf1EUOTGmyibPj8rNXvz_ZAghafTwzyGpzUGgDN5C_wh1xhSQnAyltJseqkNQR3eP-"
                    alt="Max Golden Retriever"
                  />
                  <span className="absolute -bottom-1 -right-1 p-1 bg-surface-container-lowest rounded-full shadow text-primary">
                    <span className="material-symbols-outlined text-[16px]">pets</span>
                  </span>
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center gap-space-xs flex-wrap">
                    <h2
                      className="font-headline-lg text-headline-lg text-on-surface font-bold hover:text-primary cursor-pointer transition-colors"
                      onClick={() => onSelectPet('pet-max')}
                    >
                      Max
                    </h2>
                    <span className="px-space-xs py-space-2xs rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-sm text-label-sm font-semibold">
                      Canino • Golden Retriever
                    </span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-space-2xs">
                    Tutor:{' '}
                    <span className="font-semibold text-on-surface">Carlos Mendoza</span> (ID:
                    #CL-8849) • Tel: +34 612 889 004
                  </p>
                  <div className="flex items-center gap-space-md mt-space-xs flex-wrap">
                    <span className="font-label-sm text-label-sm text-outline flex items-center gap-space-2xs">
                      <span className="material-symbols-outlined text-[16px] text-primary">
                        scale
                      </span>{' '}
                      Peso: <strong className="text-on-surface">29.4 kg</strong>
                    </span>
                    <span className="font-label-sm text-label-sm text-outline flex items-center gap-space-2xs">
                      <span className="material-symbols-outlined text-[16px] text-primary">
                        cake
                      </span>{' '}
                      Edad: <strong className="text-on-surface">3 años (Jun 2021)</strong>
                    </span>
                    <span className="font-label-sm text-label-sm text-outline flex items-center gap-space-2xs">
                      <span className="material-symbols-outlined text-[16px] text-primary">
                        pin
                      </span>{' '}
                      Chip: <strong className="text-on-surface">981098102391209</strong>
                    </span>
                  </div>
                </div>
              </div>

              {/* Reason & Clinical Tag */}
              <div className="w-full md:w-64 bg-surface-container-low p-space-sm rounded-xl border border-surface-container-high/40">
                <span className="font-label-sm text-label-sm uppercase font-semibold text-outline block mb-space-2xs">
                  Motivo de Consulta
                </span>
                <p className="font-body-sm text-body-sm text-on-surface font-semibold">
                  Revisión periódica anual y refuerzo séxtuple DHPP.
                </p>
                <span className="font-label-sm text-label-sm text-secondary block mt-space-2xs">
                  Historial: Alergia leve a pulgas (2023)
                </span>
              </div>
            </div>

            {/* CTA Action Bar */}
            <div className="flex flex-wrap items-center gap-space-sm mt-space-lg pt-space-md pl-space-xs bg-surface-container-lowest border-t border-surface-container-high/30">
              <RequirePermission permission="clinical.evolution.create">
                <button
                  onClick={() => onOpenEvolution('pet-max')}
                  className="inline-flex items-center gap-space-xs px-space-lg py-space-sm rounded-xl bg-primary text-on-primary font-label-md text-label-md font-semibold hover:bg-primary-container transition-all shadow-sm cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]">medical_services</span>
                  <span>Iniciar Consulta Médica</span>
                </button>
              </RequirePermission>
              <button
                onClick={() => onSelectPet('pet-max')}
                className="inline-flex items-center gap-space-xs px-space-md py-space-sm rounded-xl bg-surface-container text-on-surface font-label-md text-label-md font-medium hover:bg-surface-container-high transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">folder_shared</span>
                <span>Ver Ficha Completa</span>
              </button>
              <RequirePermission permission="treatment.prescribe">
                <button
                  onClick={() => onOpenPrescription('pet-max')}
                  className="inline-flex items-center gap-space-xs px-space-md py-space-sm rounded-xl bg-surface-container text-on-surface font-label-md text-label-md font-medium hover:bg-surface-container-high transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">prescriptions</span>
                  <span>Abrir Receta Rápida</span>
                </button>
              </RequirePermission>
              <button
                onClick={() =>
                  onOpenNotice(
                    'Transferir Paciente de Box',
                    'Seleccione nuevo box de destino: Box 1 (Dr. Silva), Box 3 (Disponible) o Quirófano A.'
                  )
                }
                className="ml-auto p-space-sm rounded-xl text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors cursor-pointer"
                title="Transferir Box"
              >
                <span className="material-symbols-outlined text-[20px]">swap_horiz</span>
              </button>
            </div>
          </div>

          {/* Schedule Table Section */}
          <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm border border-surface-container-high/60">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm mb-space-md">
              <div>
                <h2 className="font-headline-md text-headline-md text-on-surface font-bold">
                  Flujo de Pacientes de Hoy
                </h2>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Lista unificada de citas, ingresos ambulatorios y visitas de seguimiento
                </p>
              </div>
              <div className="flex items-center gap-space-xs">
                <div className="flex items-center bg-surface-container-low px-space-sm py-space-xs rounded-xl border border-surface-container-high/40">
                  <span className="material-symbols-outlined text-outline text-[18px] mr-1">
                    filter_list
                  </span>
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="bg-transparent font-label-sm text-label-sm text-on-surface focus:outline-none cursor-pointer"
                  >
                    <option value="Todos">Todos los estados</option>
                    <option value="En Espera">En Espera</option>
                    <option value="En Consulta">En Consulta</option>
                    <option value="Completado">Completado</option>
                    <option value="Cancelado">Cancelado</option>
                  </select>
                </div>
                <button
                  onClick={() => setFilterStatus('Todos')}
                  className="p-space-xs rounded-lg text-on-surface-variant hover:bg-surface-container cursor-pointer"
                  title="Actualizar lista"
                >
                  <span className="material-symbols-outlined text-[18px]">refresh</span>
                </button>
              </div>
            </div>

            {/* Responsive Table Container */}
            <div className="overflow-x-auto">
              <table className="w-full text-left font-body-sm text-body-sm">
                <thead>
                  <tr className="bg-surface-container-low text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider">
                    <th className="py-space-sm px-space-sm rounded-l-lg">Hora</th>
                    <th className="py-space-sm px-space-sm">Mascota &amp; Raza</th>
                    <th className="py-space-sm px-space-sm">Tutor &amp; Contacto</th>
                    <th className="py-space-sm px-space-sm">Motivo Consulta</th>
                    <th className="py-space-sm px-space-sm">Veterinario</th>
                    <th className="py-space-sm px-space-sm">Estado</th>
                    <th className="py-space-sm px-space-sm text-right rounded-r-lg">Acciones</th>
                  </tr>
                </thead>
                <tbody className="space-y-space-2xs divide-y divide-surface-container-high/20">
                  {filteredAppointments.map((apt) => (
                    <tr
                      key={apt.id}
                      className="hover:bg-surface-container-low transition-colors group"
                    >
                      <td
                        className={`py-space-md px-space-sm font-semibold ${
                          apt.status === 'Cancelado'
                            ? 'text-outline line-through'
                            : apt.status === 'En Consulta'
                            ? 'text-primary'
                            : 'text-on-surface'
                        }`}
                      >
                        {apt.time}
                      </td>
                      <td className="py-space-md px-space-sm">
                        <div
                          className="flex items-center gap-space-xs cursor-pointer"
                          onClick={() => onSelectPet(apt.petId)}
                        >
                          {apt.petPhotoUrl ? (
                            <img
                              className="w-8 h-8 rounded-lg object-cover"
                              src={apt.petPhotoUrl}
                              alt={apt.petName}
                            />
                          ) : (
                            <div className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-outline">
                              <span className="material-symbols-outlined text-[18px]">pets</span>
                            </div>
                          )}
                          <div>
                            <span className="font-label-md text-label-md font-bold text-on-surface block group-hover:text-primary transition-colors">
                              {apt.petName}
                            </span>
                            <span className="text-label-sm font-label-sm text-outline">
                              {apt.petSpecies} • {apt.petBreed}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="py-space-md px-space-sm">
                        <span className="font-medium text-on-surface block">{apt.tutorName}</span>
                        <a
                          href={`tel:${apt.tutorPhone}`}
                          className="text-label-sm text-outline hover:text-secondary"
                        >
                          {apt.tutorPhone}
                        </a>
                      </td>
                      <td className="py-space-md px-space-sm max-w-[180px]">
                        <span
                          className={`truncate block ${
                            apt.status === 'Cancelado' ? 'text-outline' : 'text-on-surface'
                          }`}
                          title={apt.reason}
                        >
                          {apt.reason}
                        </span>
                      </td>
                      <td className="py-space-md px-space-sm">
                        <span className="font-medium text-on-surface">{apt.doctorName}</span>
                        <span className="text-label-sm text-outline block">{apt.room}</span>
                      </td>
                      <td className="py-space-md px-space-sm">
                        {apt.status === 'En Consulta' && (
                          <span className="inline-flex items-center gap-1 px-space-xs py-space-2xs rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span> En
                            Consulta
                          </span>
                        )}
                        {apt.status === 'En Espera' && (
                          <span className="inline-flex items-center gap-1 px-space-xs py-space-2xs rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-sm text-label-sm font-semibold">
                            <span className="material-symbols-outlined text-[12px]">timer</span> En
                            Espera
                          </span>
                        )}
                        {apt.status === 'Completado' && (
                          <span className="inline-flex items-center gap-1 px-space-xs py-space-2xs rounded-full bg-surface-container-low text-on-secondary-container font-label-sm text-label-sm font-semibold">
                            <span className="material-symbols-outlined text-[14px] text-secondary">
                              check_circle
                            </span>{' '}
                            Completado
                          </span>
                        )}
                        {apt.status === 'Cancelado' && (
                          <span className="inline-flex items-center gap-1 px-space-xs py-space-2xs rounded-full bg-error-container text-on-error-container font-label-sm text-label-sm font-semibold">
                            <span className="material-symbols-outlined text-[12px]">cancel</span>{' '}
                            Cancelado
                          </span>
                        )}
                      </td>
                      <td className="py-space-md px-space-sm text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => onSelectPet(apt.petId)}
                            className="p-1.5 rounded-lg text-primary hover:bg-surface-container transition-colors cursor-pointer"
                            title="Ver Expediente"
                          >
                            <span className="material-symbols-outlined text-[18px]">
                              clinical_notes
                            </span>
                          </button>
                          <button
                            onClick={() =>
                              onOpenNotice(
                                `Opciones Clínicas: ${apt.petName}`,
                                `Acciones disponibles: Reasignar Box, Prescribir receta digital, enviar SMS de aviso al tutor (${apt.tutorPhone}) o imprimir justificante.`
                              )
                            }
                            className="p-1.5 rounded-lg text-outline hover:bg-surface-container transition-colors cursor-pointer"
                            title="Opciones"
                          >
                            <span className="material-symbols-outlined text-[18px]">more_vert</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Table Pagination / Status Footer */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-space-sm mt-space-md pt-space-sm border-t border-surface-container-high/40 text-label-sm font-label-sm text-on-surface-variant">
              <span>
                Mostrando {filteredAppointments.length} de {appointments.length} citas programadas
              </span>
              <div className="flex items-center gap-space-xs">
                <button className="px-space-sm py-space-2xs rounded-lg bg-surface-container hover:bg-surface-container-high transition-colors text-on-surface font-semibold">
                  Anterior
                </button>
                <span className="px-space-xs">1 de 1</span>
                <button className="px-space-sm py-space-2xs rounded-lg bg-surface-container hover:bg-surface-container-high transition-colors text-on-surface font-semibold">
                  Siguiente
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-space-lg min-w-0">
          {/* Critical Alerts & Pharmacy Stock */}
          <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm border border-surface-container-high/60">
            <div className="flex items-center justify-between mb-space-md">
              <div className="flex items-center gap-space-xs">
                <span className="material-symbols-outlined text-error text-[22px]">
                  notification_important
                </span>
                <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold">
                  Alertas &amp; Farmacia
                </h3>
              </div>
              <span className="px-space-xs py-space-2xs rounded-full bg-error-container text-on-error-container font-label-sm text-label-sm font-bold">
                2 Urgentes
              </span>
            </div>

            <div className="space-y-space-sm">
              {/* Item 1: Stock Alert */}
              <div className="p-space-sm rounded-xl bg-error-container text-on-error-container">
                <div className="flex items-start justify-between gap-space-xs">
                  <div className="flex items-start gap-space-xs">
                    <span className="material-symbols-outlined text-[18px] text-error mt-0.5">
                      vaccines
                    </span>
                    <div>
                      <h4 className="font-label-md text-label-md font-bold">
                        Stock Crítico: Vacuna Felina Triple
                      </h4>
                      <p className="font-body-sm text-body-sm text-on-surface-variant mt-space-2xs">
                        Quedan únicamente <strong className="text-error">3 dosis</strong> en el
                        refrigerador Box Farmacia B.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="mt-space-sm flex justify-end">
                  <RequirePermission permission="catalog.medicines.manage">
                    <button
                      onClick={onOpenReorder}
                      className="px-space-sm py-space-2xs bg-primary text-on-primary rounded-lg font-label-sm text-label-sm font-semibold hover:bg-primary-container transition-colors shadow-xs flex items-center gap-1 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[14px]">local_shipping</span>
                      <span>Repedir Pedido Urgente</span>
                    </button>
                  </RequirePermission>
                </div>
              </div>

              {/* Item 2: Lab Results Ready */}
              <div className="p-space-sm rounded-xl bg-surface-container-low text-on-surface border border-surface-container-high/40">
                <div className="flex items-start gap-space-xs">
                  <span className="material-symbols-outlined text-[18px] text-primary mt-0.5">
                    biotech
                  </span>
                  <div>
                    <h4 className="font-label-md text-label-md font-bold">
                      Resultado de Laboratorio Listo
                    </h4>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-space-2xs">
                      Analítica sanguínea y bioquímica de <strong>Bruno (Boxer)</strong> remitida por
                      LabCenter.
                    </p>
                    <div className="mt-space-xs flex items-center gap-space-xs">
                      <button
                        onClick={() =>
                          onOpenDocViewer(
                            'Informe Hematológico - Bruno (Boxer)',
                            'pdf'
                          )
                        }
                        className="px-space-xs py-space-2xs rounded bg-surface-container-high hover:bg-surface-container text-primary font-label-sm text-label-sm font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[14px]">visibility</span>
                        <span>Ver Informe PDF</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Facility & Operating Rooms Status Widget */}
          <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm border border-surface-container-high/60">
            <div className="flex items-center justify-between mb-space-md">
              <div className="flex items-center gap-space-xs">
                <span className="material-symbols-outlined text-primary text-[22px]">
                  meeting_room
                </span>
                <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold">
                  Ocupación de Boxes
                </h3>
              </div>
              <span className="font-label-sm text-label-sm text-secondary font-semibold">
                3/4 en uso
              </span>
            </div>

            <div className="space-y-space-xs">
              {/* Box 1 */}
              <div
                onClick={() => setSelectedBox(selectedBox === 'box1' ? null : 'box1')}
                className="flex items-center justify-between p-space-sm rounded-xl bg-surface-container-low cursor-pointer hover:bg-surface-container transition-colors"
              >
                <div className="flex items-center gap-space-xs">
                  <span className="w-2.5 h-2.5 rounded-full bg-error"></span>
                  <div>
                    <span className="font-label-md text-label-md font-bold text-on-surface block">
                      Box 1 (Consultas)
                    </span>
                    <span className="text-label-sm text-on-surface-variant">
                      Dr. Silva • Cita general
                    </span>
                  </div>
                </div>
                <span className="px-space-xs py-space-2xs rounded-full bg-surface-container-highest text-on-surface font-label-sm text-label-sm font-semibold">
                  Ocupado
                </span>
              </div>

              {/* Box 2 */}
              <div
                onClick={() => setSelectedBox(selectedBox === 'box2' ? null : 'box2')}
                className="flex items-center justify-between p-space-sm rounded-xl bg-secondary-container/30 border border-secondary/30 cursor-pointer"
              >
                <div className="flex items-center gap-space-xs">
                  <span className="w-2.5 h-2.5 rounded-full bg-secondary animate-pulse"></span>
                  <div>
                    <span className="font-label-md text-label-md font-bold text-on-secondary-container block">
                      Box 2 (Atención Actual)
                    </span>
                    <span className="text-label-sm text-on-secondary-container">
                      Dra. Jenkins • Max (Golden)
                    </span>
                  </div>
                </div>
                <span className="px-space-xs py-space-2xs rounded-full bg-surface-container-lowest text-on-secondary-container font-label-sm text-label-sm font-bold shadow-xs">
                  En Atención
                </span>
              </div>

              {/* Box 3 */}
              <div
                onClick={() => setSelectedBox(selectedBox === 'box3' ? null : 'box3')}
                className="flex items-center justify-between p-space-sm rounded-xl bg-surface-container-low cursor-pointer hover:bg-surface-container transition-colors"
              >
                <div className="flex items-center gap-space-xs">
                  <span className="w-2.5 h-2.5 rounded-full bg-secondary"></span>
                  <div>
                    <span className="font-label-md text-label-md font-bold text-on-surface block">
                      Box 3 (Especialidades)
                    </span>
                    <span className="text-label-sm text-on-surface-variant">
                      Higienizado &amp; Libre
                    </span>
                  </div>
                </div>
                <span className="px-space-xs py-space-2xs rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-sm text-label-sm font-semibold">
                  Disponible
                </span>
              </div>

              {/* Operating Room A */}
              <div
                onClick={() => setSelectedBox(selectedBox === 'qui' ? null : 'qui')}
                className="flex items-center justify-between p-space-sm rounded-xl bg-surface-container-low cursor-pointer hover:bg-surface-container transition-colors"
              >
                <div className="flex items-center gap-space-xs">
                  <span className="w-2.5 h-2.5 rounded-full bg-error animate-ping"></span>
                  <div>
                    <span className="font-label-md text-label-md font-bold text-on-surface block">
                      Quirófano A
                    </span>
                    <span className="text-label-sm text-on-surface-variant">
                      Cirugía traumatológica en curso
                    </span>
                  </div>
                </div>
                <span className="px-space-xs py-space-2xs rounded-full bg-error-container text-on-error-container font-label-sm text-label-sm font-bold">
                  Hasta 12:30 PM
                </span>
              </div>
            </div>
          </div>

          {/* Interactive Mini Calendar Widget */}
          <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm border border-surface-container-high/60">
            <div className="flex items-center justify-between mb-space-sm">
              <div className="flex items-center gap-space-xs">
                <span className="material-symbols-outlined text-primary text-[20px]">
                  calendar_month
                </span>
                <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold">
                  Octubre 2024
                </h3>
              </div>
              <div className="flex items-center gap-1">
                <button className="p-1 rounded-lg hover:bg-surface-container text-on-surface-variant">
                  <span className="material-symbols-outlined text-[18px]">chevron_left</span>
                </button>
                <button className="p-1 rounded-lg hover:bg-surface-container text-on-surface-variant">
                  <span className="material-symbols-outlined text-[18px]">chevron_right</span>
                </button>
              </div>
            </div>

            {/* Days of Week Header */}
            <div className="grid grid-cols-7 gap-1 text-center font-label-sm text-label-sm text-outline font-semibold mb-space-xs">
              <span>Lu</span>
              <span>Ma</span>
              <span>Mi</span>
              <span>Ju</span>
              <span>Vi</span>
              <span>Sá</span>
              <span>Do</span>
            </div>

            {/* Calendar Days Matrix */}
            <div className="grid grid-cols-7 gap-1 text-center font-body-sm text-body-sm">
              <span className="p-1 text-outline-variant text-label-sm">29</span>
              <span className="p-1 text-outline-variant text-label-sm">30</span>
              <span className="p-1 text-on-surface-variant hover:bg-surface-container rounded-lg cursor-pointer">
                1
              </span>
              <span className="p-1 text-on-surface-variant hover:bg-surface-container rounded-lg cursor-pointer">
                2
              </span>
              <span className="p-1 text-on-surface-variant hover:bg-surface-container rounded-lg relative cursor-pointer">
                3
                <span className="w-1 h-1 rounded-full bg-primary absolute bottom-1 left-1/2 -translate-x-1/2"></span>
              </span>
              <span className="p-1 text-on-surface-variant hover:bg-surface-container rounded-lg cursor-pointer">
                4
              </span>
              <span className="p-1 text-outline font-medium rounded-lg">5</span>
              <span className="p-1 text-on-surface-variant hover:bg-surface-container rounded-lg cursor-pointer">
                6
              </span>
              <span className="p-1 text-on-surface-variant hover:bg-surface-container rounded-lg cursor-pointer">
                7
              </span>
              <span className="p-1 text-on-surface-variant hover:bg-surface-container rounded-lg relative cursor-pointer">
                8
                <span className="w-1 h-1 rounded-full bg-secondary absolute bottom-1 left-1/2 -translate-x-1/2"></span>
              </span>
              <span className="p-1 text-on-surface-variant hover:bg-surface-container rounded-lg cursor-pointer">
                9
              </span>
              <span className="p-1 text-on-surface-variant hover:bg-surface-container rounded-lg cursor-pointer">
                10
              </span>
              <span className="p-1 text-on-surface-variant hover:bg-surface-container rounded-lg cursor-pointer">
                11
              </span>
              <span className="p-1 text-outline font-medium rounded-lg">12</span>
              <span className="p-1 text-on-surface-variant hover:bg-surface-container rounded-lg cursor-pointer">
                13
              </span>
              <span className="p-1 text-on-surface-variant hover:bg-surface-container rounded-lg relative cursor-pointer">
                14
                <span className="w-1 h-1 rounded-full bg-primary absolute bottom-1 left-1/2 -translate-x-1/2"></span>
              </span>
              <span className="p-1 text-on-surface-variant hover:bg-surface-container rounded-lg cursor-pointer">
                15
              </span>
              <span className="p-1 text-on-surface-variant hover:bg-surface-container rounded-lg cursor-pointer">
                16
              </span>
              <span className="p-1 text-on-surface-variant hover:bg-surface-container rounded-lg relative cursor-pointer">
                17
                <span className="w-1 h-1 rounded-full bg-error absolute bottom-1 left-1/2 -translate-x-1/2"></span>
              </span>
              <span className="p-1 text-on-surface-variant hover:bg-surface-container rounded-lg cursor-pointer">
                18
              </span>
              <span className="p-1 text-outline font-medium rounded-lg">19</span>
              <span className="p-1 text-on-surface-variant hover:bg-surface-container rounded-lg cursor-pointer">
                20
              </span>
              <span className="p-1 text-on-surface-variant hover:bg-surface-container rounded-lg cursor-pointer">
                21
              </span>
              <span className="p-1 text-on-surface-variant hover:bg-surface-container rounded-lg relative cursor-pointer">
                22
                <span className="w-1 h-1 rounded-full bg-primary absolute bottom-1 left-1/2 -translate-x-1/2"></span>
              </span>
              <span className="p-1 text-on-surface-variant hover:bg-surface-container rounded-lg cursor-pointer">
                23
              </span>

              {/* Day 24 (Today) */}
              <div
                onClick={() => setSelectedCalendarDay(24)}
                className={`p-1 font-bold rounded-lg relative shadow-xs cursor-pointer ${
                  selectedCalendarDay === 24
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container hover:bg-surface-container-high'
                }`}
              >
                24
                <span className="w-1 h-1 rounded-full bg-secondary-fixed absolute bottom-1 left-1/2 -translate-x-1/2"></span>
              </div>

              <span
                onClick={() => setSelectedCalendarDay(25)}
                className={`p-1 rounded-lg relative cursor-pointer ${
                  selectedCalendarDay === 25
                    ? 'bg-primary text-on-primary font-bold'
                    : 'text-on-surface-variant hover:bg-surface-container'
                }`}
              >
                25
                <span className="w-1 h-1 rounded-full bg-primary absolute bottom-1 left-1/2 -translate-x-1/2"></span>
              </span>
              <span className="p-1 text-outline font-medium rounded-lg">26</span>
              <span className="p-1 text-on-surface-variant hover:bg-surface-container rounded-lg cursor-pointer">
                27
              </span>
              <span
                onClick={() => setSelectedCalendarDay(28)}
                className={`p-1 rounded-lg relative cursor-pointer ${
                  selectedCalendarDay === 28
                    ? 'bg-primary text-on-primary font-bold'
                    : 'text-on-surface-variant hover:bg-surface-container'
                }`}
              >
                28
                <span className="w-1 h-1 rounded-full bg-primary absolute bottom-1 left-1/2 -translate-x-1/2"></span>
              </span>
              <span className="p-1 text-on-surface-variant hover:bg-surface-container rounded-lg cursor-pointer">
                29
              </span>
              <span className="p-1 text-on-surface-variant hover:bg-surface-container rounded-lg cursor-pointer">
                30
              </span>
              <span className="p-1 text-on-surface-variant hover:bg-surface-container rounded-lg cursor-pointer">
                31
              </span>
              <span className="p-1 text-outline-variant text-label-sm">1</span>
              <span className="p-1 text-outline-variant text-label-sm">2</span>
            </div>

            <div className="flex items-center justify-between mt-space-md pt-space-xs text-label-sm font-label-sm text-outline border-t border-surface-container-high/40">
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-primary"></span>
                <span>Citas regulares</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-error"></span>
                <span>Cirugías</span>
              </div>
              <button
                onClick={() =>
                  onOpenNotice(
                    'Calendario Mensual Completo',
                    'Total de citas agendadas para Octubre 2024: 614 consultas, 48 cirugías programadas, 12 jornadas de vacunación comunitaria.'
                  )
                }
                className="text-primary font-semibold hover:underline cursor-pointer"
              >
                Ver mes
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
