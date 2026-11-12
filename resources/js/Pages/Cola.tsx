import React from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { SecurityLayout } from '../Components/SecurityLayout';
import { Appointment, PageProps } from '../types';

interface QueueItem extends Appointment {
  position: number;
}

interface QueueProps extends PageProps {
  queue: QueueItem[];
  vets: { id: number; name: string }[];
  filters: { vet_id: string | number | null };
}

export default function Cola({ queue, vets, filters }: QueueProps) {
  const { auth } = usePage<PageProps>().props;
  const isVet = auth.user?.role === 'veterinario';

  return (
    <SecurityLayout currentView="cola">
      <Head title="Cola de atención" />
      <div className="flex flex-col gap-space-lg">
        <div>
          <p className="font-label-md text-label-md font-bold uppercase tracking-wider text-secondary">
            Citas y atención
          </p>
          <h1 className="mt-1 font-display-lg text-display-lg text-on-surface">Cola de atención</h1>
          <p className="mt-2 text-sm text-on-surface-variant">Pacientes ordenados por hora de llegada.</p>
        </div>

        <div className="max-w-sm rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-5 shadow-xs">
          <label className="text-sm font-semibold text-on-surface-variant">
            Veterinario
            <select
              value={String(filters.vet_id ?? '')}
              onChange={(event) =>
                router.get('/cola', { vet_id: event.target.value }, { preserveState: true })
              }
              className="mt-1.5 w-full rounded-lg bg-surface-container-low px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Todos</option>
              {vets.map((vet) => (
                <option key={vet.id} value={vet.id}>
                  {vet.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="overflow-hidden rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface-container-low text-xs font-semibold uppercase text-on-surface-variant">
                <tr>
                  <th className="p-4">Posición</th>
                  <th className="p-4">Paciente</th>
                  <th className="p-4">Propietario</th>
                  <th className="p-4">Veterinario</th>
                  <th className="p-4">Llegada</th>
                  <th className="p-4">Tiempo de espera</th>
                  {isVet && <th className="p-4 text-right">Acción</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container-high/30">
                {queue.map((item) => (
                  <tr key={item.id}>
                    <td className="p-4 text-lg font-bold text-primary">#{item.position}</td>
                    <td className="p-4">
                      <strong>{item.pet.name}</strong>
                      <div className="text-xs text-on-surface-variant">{item.pet.species_label}</div>
                    </td>
                    <td className="p-4">{item.owner.full_name}</td>
                    <td className="p-4">{item.vet.name}</td>
                    <td className="p-4 text-xs text-on-surface-variant">
                      {item.arrived_at ? new Date(item.arrived_at).toLocaleTimeString('es-ES') : '—'}
                    </td>
                    <td className="p-4">{item.arrived_at ? formatWait(item.arrived_at) : '—'}</td>
                    {isVet && (
                      <td className="p-4 text-right">
                        <Link
                          href={`/mascotas/${item.pet.id}/historia?appointment_id=${item.id}`}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-on-primary shadow-xs transition-colors hover:bg-primary/90"
                        >
                          <span className="material-symbols-outlined text-[16px]">stethoscope</span>
                          <span>Atender</span>
                        </Link>
                      </td>
                    )}
                  </tr>
                ))}
                {queue.length === 0 && (
                  <tr>
                    <td colSpan={isVet ? 7 : 6} className="p-10 text-center text-sm text-on-surface-variant">
                      No hay pacientes en espera.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </SecurityLayout>
  );
}

function formatWait(arrivedAt: string) {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(arrivedAt).getTime()) / 60000));
  return `${Math.floor(minutes / 60)}h ${minutes % 60}min`;
}
