import React, { useState } from 'react';
import { LegacyAppointment } from '../types';
import { RequirePermission } from '../auth/RequirePermission';

interface AgendaViewProps {
  appointments: LegacyAppointment[];
  onOpenNewAppointment: () => void;
  onSelectPet: (petId: string) => void;
  onOpenNotice: (title: string, desc: string) => void;
}

export const AgendaView: React.FC<AgendaViewProps> = ({
  appointments,
  onOpenNewAppointment,
  onSelectPet,
  onOpenNotice,
}) => {
  const [selectedDoctor, setSelectedDoctor] = useState<string>('Todos');
  const [selectedDate] = useState('24 Octubre 2024');

  const doctors = ['Todos', 'Dra. Jenkins', 'Dr. Silva'];

  const timeSlots = [
    '09:00 AM',
    '09:30 AM',
    '10:00 AM',
    '10:30 AM',
    '11:00 AM',
    '11:30 AM',
    '12:00 PM',
    '12:30 PM',
    '04:00 PM',
    '04:30 PM',
    '05:00 PM',
    '05:30 PM',
    '06:00 PM',
  ];

  const filtered = appointments.filter((apt) => {
    if (selectedDoctor === 'Todos') return true;
    return apt.doctorName.includes(selectedDoctor);
  });

  return (
    <div className="flex flex-col w-full pb-space-2xl">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-md mb-space-lg">
        <div>
          <div className="flex items-center gap-space-xs text-secondary mb-space-2xs">
            <span className="material-symbols-outlined text-[18px]">calendar_month</span>
            <span className="font-label-md text-label-md uppercase tracking-wider text-secondary font-bold">
              Planificación Hospitalaria &amp; Box
            </span>
          </div>
          <h1 className="font-display-lg text-display-lg text-on-surface">Agenda de Citas</h1>
          <p className="font-body-md text-body-md text-on-surface-variant">
            {selectedDate} • Central Clínica Sede Norte
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center bg-surface-container-low px-3 py-1.5 rounded-lg border border-surface-container-high/60">
            <span className="text-xs text-outline mr-2 font-semibold">Veterinario:</span>
            <select
              value={selectedDoctor}
              onChange={(e) => setSelectedDoctor(e.target.value)}
              className="bg-transparent text-sm font-bold text-on-surface focus:outline-none cursor-pointer"
            >
              {doctors.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <RequirePermission permission="appointments.manage">
            <button
              onClick={onOpenNewAppointment}
              className="flex items-center gap-2 px-4 py-2 bg-primary text-on-primary rounded-lg font-semibold text-sm hover:bg-primary-container transition-colors shadow-xs cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">add_circle</span>
              <span>+ Agendar Cita</span>
            </button>
          </RequirePermission>
        </div>
      </div>

      {/* Agenda Grid */}
      <div className="bg-surface-container-lowest rounded-2xl shadow-xs border border-surface-container-high/60 overflow-hidden">
        <div className="p-4 bg-surface-container-low border-b border-surface-container-high/40 flex justify-between items-center">
          <span className="font-bold text-sm text-on-surface">Franjas Horarias del Turno</span>
          <span className="text-xs text-on-surface-variant font-medium">
            Mostrando {filtered.length} citas asignadas
          </span>
        </div>

        <div className="divide-y divide-surface-container-high/30">
          {timeSlots.map((slot) => {
            const aptInSlot = filtered.find((a) => a.time.startsWith(slot.substring(0, 5)));
            return (
              <div
                key={slot}
                className="flex items-center p-4 hover:bg-surface-container-low/40 transition-colors"
              >
                <div className="w-24 font-bold text-sm text-primary flex-shrink-0">{slot}</div>

                {aptInSlot ? (
                  <div
                    onClick={() => onSelectPet(aptInSlot.petId)}
                    className="flex-1 flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 rounded-xl bg-surface-container-low border border-surface-container-high/50 cursor-pointer hover:bg-surface-container transition-all"
                  >
                    <div className="flex items-center gap-3">
                      {aptInSlot.petPhotoUrl ? (
                        <img
                          src={aptInSlot.petPhotoUrl}
                          alt={aptInSlot.petName}
                          className="w-10 h-10 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-surface-container flex items-center justify-center text-primary">
                          <span className="material-symbols-outlined text-[20px]">pets</span>
                        </div>
                      )}
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-on-surface">{aptInSlot.petName}</span>
                          <span className="text-xs px-2 py-0.5 rounded-full bg-secondary-container/40 text-secondary font-semibold">
                            {aptInSlot.petSpecies} • {aptInSlot.petBreed}
                          </span>
                        </div>
                        <p className="text-xs text-on-surface-variant">
                          Tutor: {aptInSlot.tutorName} • Motivo: {aptInSlot.reason}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 mt-2 sm:mt-0 flex-wrap sm:flex-nowrap">
                      <div className="text-right">
                        <span className="text-xs font-bold text-on-surface block">
                          {aptInSlot.doctorName}
                        </span>
                        <span className="text-[11px] text-outline">{aptInSlot.room}</span>
                      </div>
                      <span
                        className={`text-xs px-2.5 py-1 rounded-full font-bold ${
                          aptInSlot.status === 'En Consulta'
                            ? 'bg-secondary-container text-on-secondary-container'
                            : aptInSlot.status === 'En Espera'
                            ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                            : aptInSlot.status === 'Completado'
                            ? 'bg-surface-container text-on-surface'
                            : 'bg-error-container text-on-error-container'
                        }`}
                      >
                        {aptInSlot.status}
                      </span>
                      {aptInSlot.status === 'En Espera' && (
                        <RequirePermission permission="queue.checkin">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenNotice(
                                `Check-in de Llegada: ${aptInSlot.petName}`,
                                `Registrada la llegada del paciente a la cola de atención del ${aptInSlot.doctorName} (RU-REC-07, RN-08).`
                              );
                            }}
                            className="px-2 py-1 rounded bg-secondary-container text-on-secondary-container font-semibold text-xs hover:bg-secondary transition-colors cursor-pointer flex items-center gap-1 shadow-2xs"
                            title="Registrar llegada en cola de espera (RU-REC-07)"
                          >
                            <span className="material-symbols-outlined text-[14px]">how_to_reg</span>
                            <span>Check-in</span>
                          </button>
                        </RequirePermission>
                      )}
                      <RequirePermission permission="appointments.manage">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenNotice(
                              `Reprogramar Cita: ${aptInSlot.petName}`,
                              `Cambio de horario para la cita de ${aptInSlot.petName} con ${aptInSlot.doctorName} (RU-REC-06, RN-05).`
                            );
                          }}
                          className="p-1 rounded hover:bg-surface-container text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
                          title="Reprogramar cita (RU-REC-06, RN-05)"
                        >
                          <span className="material-symbols-outlined text-[16px]">edit_calendar</span>
                        </button>
                      </RequirePermission>
                      <RequirePermission permission="appointments.manage">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenNotice(
                              `Cancelar Cita: ${aptInSlot.petName}`,
                              `La cita pasará a estado Cancelada conservando motivo y auditoría (RU-REC-06).`
                            );
                          }}
                          className="p-1 rounded hover:bg-error-container text-error transition-colors cursor-pointer"
                          title="Cancelar cita (RU-REC-06)"
                        >
                          <span className="material-symbols-outlined text-[16px]">event_busy</span>
                        </button>
                      </RequirePermission>
                    </div>
                  </div>
                ) : (
                  <RequirePermission permission="appointments.manage">
                    <div
                      onClick={onOpenNewAppointment}
                      className="flex-1 py-2 px-3 border border-dashed border-outline-variant/60 rounded-xl text-xs text-outline hover:border-primary hover:text-primary transition-all flex items-center justify-between cursor-pointer"
                    >
                      <span>Hueco libre para consulta / urgencia</span>
                      <span className="font-semibold">+ Asignar turno</span>
                    </div>
                  </RequirePermission>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
