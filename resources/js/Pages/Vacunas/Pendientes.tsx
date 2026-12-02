import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { SecurityLayout } from '../../Components/SecurityLayout';
import { Option, PageProps, PendingVaccineItem } from '../../types';
import { parseDate } from '../../utils/formatters';

interface PendientesProps extends PageProps {
  items?: PendingVaccineItem[];
  filters?: {
    from?: string;
    to?: string;
    species?: string;
  };
  species?: Option[];
}

const inputClass =
  'mt-1 w-full rounded-lg bg-surface-container-low px-3 py-2 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary';

export default function Pendientes({
  items = [],
  filters = {},
  species = [],
}: PendientesProps) {
  const [fromDate, setFromDate] = useState(filters.from || '');
  const [toDate, setToDate] = useState(filters.to || '');
  const [selectedSpecies, setSelectedSpecies] = useState(filters.species || '');
  const { auth } = usePage<PageProps>().props;
  const canSchedule = auth.user?.role === 'administrador' || auth.user?.role === 'recepcionista';
  const [sendingPetId, setSendingPetId] = useState<number | null>(null);

  const sendReminder = (item: PendingVaccineItem) => {
    if (!window.confirm(`¿Enviar a ${item.owner.email} un recordatorio con las vacunas pendientes de ${item.pet.name}?`)) {
      return;
    }
    router.post(`/mascotas/${item.pet.id}/vacunas/recordatorio`, {}, {
      preserveScroll: true,
      onStart: () => setSendingPetId(item.pet.id),
      onFinish: () => setSendingPetId(null),
    });
  };

  const handleFilter = (e: React.FormEvent) => {
    e.preventDefault();
    router.get(
      '/vacunas/pendientes',
      {
        from: fromDate || undefined,
        to: toDate || undefined,
        species: selectedSpecies || undefined,
      },
      { preserveState: true, preserveScroll: true }
    );
  };

  const handleReset = () => {
    setFromDate('');
    setToDate('');
    setSelectedSpecies('');
    router.get('/vacunas/pendientes', {}, { preserveState: true, preserveScroll: true });
  };

  const overdueCount = items.filter((i) => i.status === 'vencida').length;
  const upcomingCount = items.filter((i) => i.status === 'proxima').length;

  return (
    <SecurityLayout currentView="vacunas/pendientes">
      <Head title="Vacunas Pendientes - VetCare" />

      <div className="flex flex-col gap-space-lg">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-label-md text-label-md font-bold uppercase tracking-wider text-secondary">
              Medicina Preventiva e Inmunizaciones
            </p>
            <h1 className="mt-1 font-display-lg text-display-lg text-on-surface">
              Vacunas Pendientes
            </h1>
            <p className="mt-2 text-sm text-on-surface-variant">
              Control de biológicos vencidos y próximos a vencer para seguimiento preventivo y contacto
              con propietarios (UC-17 / RU-REC-08).
            </p>
          </div>
        </div>

        {/* Metric Badges */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-4 shadow-xs">
            <span className="text-xs font-bold uppercase tracking-wider text-outline">
              Total Dosis Pendientes
            </span>
            <p className="mt-1 text-2xl font-bold text-on-surface">{items.length}</p>
          </div>

          <div className="rounded-2xl border border-error/30 bg-error-container/40 p-4 shadow-xs">
            <span className="text-xs font-bold uppercase tracking-wider text-error">
              Dosis Vencidas (Atrasadas)
            </span>
            <p className="mt-1 text-2xl font-bold text-error">{overdueCount}</p>
          </div>

          <div className="rounded-2xl border border-amber-400/40 bg-amber-500/10 p-4 shadow-xs">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
              Próximas en los Siguientes 30 días
            </span>
            <p className="mt-1 text-2xl font-bold text-amber-700 dark:text-amber-300">
              {upcomingCount}
            </p>
          </div>
        </div>

        {/* Filter Bar */}
        <form
          onSubmit={handleFilter}
          className="rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-5 shadow-xs space-y-4"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-outline">
              Filtros de búsqueda
            </span>
            {(fromDate || toDate || selectedSpecies) && (
              <button
                type="button"
                onClick={handleReset}
                className="text-xs font-semibold text-primary hover:underline cursor-pointer"
              >
                Limpiar filtros
              </button>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label className="block text-xs font-semibold text-on-surface">
                Desde (Fecha programada)
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className={inputClass}
                />
              </label>
            </div>

            <div>
              <label className="block text-xs font-semibold text-on-surface">
                Hasta (Fecha programada)
                <input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className={inputClass}
                />
              </label>
            </div>

            <div>
              <label className="block text-xs font-semibold text-on-surface">
                Especie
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
              </label>
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                className="w-full rounded-xl bg-primary px-4 py-2 text-sm font-bold text-on-primary hover:bg-primary/90 transition-colors shadow-xs cursor-pointer"
              >
                Filtrar
              </button>
            </div>
          </div>
        </form>

        {/* Pending Vaccines Table */}
        <section className="overflow-hidden rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface-container-low text-xs font-semibold uppercase text-on-surface-variant">
                <tr>
                  <th className="p-4">Estado</th>
                  <th className="p-4">Fecha Programada</th>
                  <th className="p-4">Vacuna / Biológico</th>
                  <th className="p-4">Paciente</th>
                  <th className="p-4">Propietario / Contacto</th>
                  {canSchedule && <th className="p-4 text-right">Acción</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container-high/30">
                {items.map((item, idx) => {
                  const isOverdue = item.status === 'vencida';
                  return (
                    <tr
                      key={idx}
                      className="hover:bg-surface-container-low/40 transition-colors"
                    >
                      <td className="p-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${
                            isOverdue
                              ? 'bg-error-container text-on-error-container'
                              : 'bg-amber-500/20 text-amber-800 dark:text-amber-300'
                          }`}
                        >
                          <span
                            className={`h-2 w-2 rounded-full ${
                              isOverdue ? 'bg-error' : 'bg-amber-500'
                            }`}
                          />
                          <span>
                            {item.status_label || (isOverdue ? 'Vencida' : 'Próxima')}
                          </span>
                          <span className="text-[11px] opacity-80">
                            {item.days < 0
                              ? `(hace ${Math.abs(item.days)}d)`
                              : `(en ${item.days}d)`}
                          </span>
                        </span>
                      </td>

                      <td className="p-4 font-semibold text-on-surface">
                        {item.next_dose_date
                          ? parseDate(item.next_dose_date).toLocaleDateString('es-ES', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })
                          : '—'}
                      </td>

                      <td className="p-4 font-bold text-primary">
                        {item.vaccine_name}
                      </td>

                      <td className="p-4">
                        <Link
                          href={`/mascotas/${item.pet.id}/historia`}
                          className="font-bold text-on-surface hover:text-primary hover:underline"
                        >
                          {item.pet.name}
                        </Link>
                        <span className="ml-2 rounded-md bg-surface-container px-2 py-0.5 text-xs text-on-surface-variant">
                          {item.pet.species_label}
                        </span>
                      </td>

                      <td className="p-4">
                        <Link
                          href={`/propietarios/${item.owner.id}`}
                          className="block font-semibold text-on-surface hover:text-primary hover:underline"
                        >
                          {item.owner.full_name}
                        </Link>
                        <div className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-on-surface-variant">
                          {item.owner.phone && (
                            <span className="inline-flex items-center gap-1">
                              <span className="material-symbols-outlined text-[13px]" aria-hidden="true">call</span>
                              <span>{item.owner.phone}</span>
                            </span>
                          )}
                          {item.owner.email && (
                            <a
                              href={`mailto:${item.owner.email}`}
                              className="inline-flex items-center gap-1 hover:text-primary"
                            >
                              <span className="material-symbols-outlined text-[13px]">mail</span>
                              <span>{item.owner.email}</span>
                            </a>
                          )}
                        </div>
                      </td>

                      {canSchedule && (
                        <td className="p-4">
                          <div className="flex flex-col items-end gap-1.5">
                            <Link
                              href={`/agenda?${new URLSearchParams({ pet_id: String(item.pet.id), reason: `Vacunación: ${item.vaccine_name}` })}`}
                              className="inline-flex items-center gap-1 rounded-xl bg-primary px-3 py-1.5 text-xs font-bold text-on-primary hover:bg-primary/90 transition-colors shadow-xs"
                            >
                              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">event</span>
                              <span>Agendar cita</span>
                            </Link>
                            <button
                              type="button"
                              onClick={() => sendReminder(item)}
                              disabled={sendingPetId === item.pet.id}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-secondary-container px-3 py-1.5 text-xs font-bold text-on-secondary-container transition-colors hover:bg-secondary-container/80 disabled:cursor-wait disabled:opacity-60"
                            >
                              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">forward_to_inbox</span>
                              <span>{sendingPetId === item.pet.id ? 'Enviando…' : 'Enviar recordatorio'}</span>
                            </button>
                            {item.reminder_sent_at && (
                              <span className="text-[11px] text-on-surface-variant">
                                Último envío: {parseDate(item.reminder_sent_at).toLocaleString('es-BO', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                              </span>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}

                {items.length === 0 && (
                  <tr>
                    <td
                      colSpan={canSchedule ? 6 : 5}
                      className="p-12 text-center text-sm text-on-surface-variant"
                    >
                      <span className="material-symbols-outlined mx-auto mb-2 block text-[36px] text-outline">
                        event_available
                      </span>
                      <p className="font-semibold">
                        No existen vacunas pendientes en el periodo seleccionado
                      </p>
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
