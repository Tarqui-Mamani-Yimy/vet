import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { SecurityLayout } from '../../Components/SecurityLayout';
import { Owner, PageProps, Pet, PrescriptionItem } from '../../types';
import { parseDate } from '../../utils/formatters';

interface RecetasIndexProps extends PageProps {
  pet: Pet;
  owner: Owner;
  prescriptions: PrescriptionItem[];
}

export default function Index({ pet, owner, prescriptions = [] }: RecetasIndexProps) {
  return (
    <SecurityLayout currentView="directorio">
      <Head title={`Recetas Médicas - ${pet.name}`} />

      <div className="flex flex-col gap-space-lg">
        {/* Navigation & Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Link
              href={owner?.id ? `/propietarios/${owner.id}` : '/directorio'}
              className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
            >
              <span className="material-symbols-outlined text-[18px]">arrow_back</span>
              <span>Volver a {owner?.full_name || 'propietario'}</span>
            </Link>
            <p className="mt-2 font-label-md text-label-md font-bold uppercase tracking-wider text-secondary">
              Prescripciones Médicas
            </p>
            <h1 className="mt-0.5 font-display-lg text-display-lg text-on-surface">
              Recetas de {pet.name}
            </h1>
            <p className="mt-1 text-sm text-on-surface-variant">
              Historial de recetas emitidas para reimpresión y entrega a propietarios (UC-14 alt A).
            </p>
          </div>
        </div>

        {/* Patient & Owner Quick Summary */}
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-5 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <span className="material-symbols-outlined text-[24px]">pets</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <strong className="text-base text-on-surface">{pet.name}</strong>
                <span className="rounded-full bg-surface-container-high px-2 py-0.5 text-xs text-on-surface-variant">
                  {pet.species_label || pet.species}
                </span>
                {pet.breed && (
                  <span className="text-xs text-on-surface-variant">· {pet.breed}</span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-on-surface-variant">
                Tutor:{' '}
                <strong className="text-on-surface">
                  {owner?.full_name || `${owner?.first_name || ''} ${owner?.last_name || ''}`}
                </strong>{' '}
                · CI: {owner?.ci} · Tel: {owner?.phone}
              </p>
            </div>
          </div>

          <span className="rounded-xl bg-surface-container px-3 py-1.5 text-xs font-semibold text-on-surface">
            {prescriptions.length} {prescriptions.length === 1 ? 'receta' : 'recetas'}
          </span>
        </section>

        {/* Prescriptions List */}
        <section className="overflow-hidden rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface-container-low text-xs font-semibold uppercase text-on-surface-variant">
                <tr>
                  <th className="p-4">Fecha</th>
                  <th className="p-4">Medicamento</th>
                  <th className="p-4">Dosis</th>
                  <th className="p-4">Frecuencia y Duración</th>
                  <th className="p-4">Médico Responsable</th>
                  <th className="p-4 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container-high/30">
                {prescriptions.map((item) => (
                  <tr key={item.id} className="hover:bg-surface-container-low/40 transition-colors">
                    <td className="p-4 text-xs font-medium text-on-surface">
                      {parseDate(item.created_at).toLocaleDateString('es-ES', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="p-4 font-bold text-on-surface">
                      {item.medication_name}
                    </td>
                    <td className="p-4 font-semibold text-primary">
                      {item.dose_mg} mg
                    </td>
                    <td className="p-4 text-xs text-on-surface-variant">
                      {item.frequency} por {item.duration_days} días
                    </td>
                    <td className="p-4 text-xs text-on-surface">
                      Dra./Dr. {item.vet.name}
                    </td>
                    <td className="p-4 text-right">
                      <Link
                        href={item.prescription_url}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-on-primary shadow-xs hover:bg-primary/90 transition-colors"
                      >
                        <span className="material-symbols-outlined text-[16px]">print</span>
                        <span>Reimprimir receta</span>
                      </Link>
                    </td>
                  </tr>
                ))}
                {prescriptions.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-12 text-center text-sm text-on-surface-variant">
                      No se han emitido recetas médicas para este paciente.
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
