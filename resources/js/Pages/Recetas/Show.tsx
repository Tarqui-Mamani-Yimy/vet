import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { FlashToast } from '../../Components/FlashToast';
import { ClinicInfo, Option, Owner, PageProps, Pet, Treatment } from '../../types';

interface RecetaShowProps extends PageProps {
  clinic: ClinicInfo;
  treatment: Treatment;
  pet: Pet;
  owner: Owner;
  vet: { id: number; name: string };
  issued_at: string;
}

export default function Show({
  clinic,
  treatment,
  pet,
  owner,
  vet,
  issued_at,
}: RecetaShowProps) {
  const [sending, setSending] = useState(false);

  const handlePrint = () => {
    window.print();
  };

  const handleEmail = () => {
    router.post(`/tratamientos/${treatment.id}/receta/enviar`, {}, {
      preserveScroll: true,
      onStart: () => setSending(true),
      onFinish: () => setSending(false),
    });
  };

  const formattedDate = issued_at
    ? new Date(issued_at).toLocaleDateString('es-ES', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      })
    : new Date().toLocaleDateString('es-ES', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      });

  return (
    <div className="min-h-screen bg-surface py-8 text-on-surface antialiased print:bg-white print:py-0 print:text-black">
      <Head title={`Receta Médica - ${treatment.medication_name} - ${pet.name}`} />

      {/* Top Action Bar (hidden on print) */}
      <div className="no-print mx-auto mb-6 flex max-w-3xl items-center justify-between px-4">
        <Link
          href={`/mascotas/${pet.id}/recetas`}
          className="inline-flex items-center gap-1.5 rounded-lg bg-surface-container px-3.5 py-2 text-xs font-semibold text-on-surface hover:bg-surface-container-high transition-colors"
        >
          <span className="material-symbols-outlined text-[16px]">arrow_back</span>
          <span>Volver a recetas</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleEmail}
          disabled={sending}
          title={`Enviar a ${owner.email}`}
          className="inline-flex items-center gap-2 rounded-xl bg-surface-container px-4 py-2.5 text-sm font-bold text-primary hover:bg-surface-container-high transition-colors disabled:cursor-wait disabled:opacity-60"
        >
          <span className="material-symbols-outlined text-[18px]">{sending ? 'progress_activity' : 'forward_to_inbox'}</span>
          <span>{sending ? 'Enviando…' : 'Enviar al propietario'}</span>
        </button>
        <button
          type="button"
          onClick={handlePrint}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-on-primary shadow-sm hover:bg-primary/90 transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">print</span>
          <span>Imprimir / Guardar PDF</span>
        </button>
        </div>
      </div>

      {/* Prescription Document Sheet */}
      <div className="mx-auto max-w-3xl rounded-2xl border border-surface-container-high/80 bg-white p-8 shadow-md print:max-w-none print:rounded-none print:border-none print:p-0 print:shadow-none">
        {/* Clinic Header */}
        <header className="border-b-2 border-primary/20 pb-6 print:border-black/30">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div className="flex items-center gap-3">
              {clinic?.logo_url ? (
                <img
                  src={clinic.logo_url}
                  alt={clinic?.name || 'Logo de la clínica'}
                  className="h-12 w-12 rounded-xl object-contain border border-surface-container-high/60 p-0.5 print:border print:border-black"
                />
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-on-primary print:border print:border-black">
                  <span className="material-symbols-outlined text-[28px]">pets</span>
                </div>
              )}
              <div>
                <h1 className="text-xl font-bold tracking-tight text-primary print:text-black">
                  {clinic?.name || 'Clínica Veterinaria VetCare'}
                </h1>
                <p className="text-xs text-on-surface-variant print:text-neutral-700">
                  {clinic?.address || 'Dirección de la clínica'}
                </p>
                <p className="text-xs text-on-surface-variant print:text-neutral-700">
                  NIT: {clinic?.nit || '—'} · Teléfono: {clinic?.phone || '—'}
                </p>
              </div>
            </div>

            <div className="text-left sm:text-right">
              <span className="inline-block rounded-md bg-primary/10 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-primary print:border print:border-black print:bg-white print:text-black">
                Receta Oficial
              </span>
              <p className="mt-1 text-xs text-on-surface-variant print:text-neutral-700">
                Folio: #{treatment.id.toString().padStart(6, '0')}
              </p>
              <p className="text-xs text-on-surface-variant print:text-neutral-700">
                Fecha: {formattedDate}
              </p>
            </div>
          </div>
        </header>

        {/* Patient & Owner Meta Box */}
        <section className="my-6 rounded-xl border border-surface-container-high/60 bg-surface-container-low/40 p-4 text-xs print:border-black/20 print:bg-neutral-50/50">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <h2 className="mb-1 text-[11px] font-bold uppercase tracking-wider text-outline print:text-black">
                Datos del Paciente
              </h2>
              <p className="text-sm font-bold text-on-surface print:text-black">{pet.name}</p>
              <p className="text-on-surface-variant print:text-neutral-700">
                {pet.species_label || pet.species} · {pet.breed || 'Sin raza'} ·{' '}
                {pet.sex_label || pet.sex}
              </p>
              <p className="text-on-surface-variant print:text-neutral-700">
                Edad: {pet.age_label || '—'} · Peso:{' '}
                {pet.current_weight ? `${pet.current_weight} kg` : 'Registrado en consulta'}
              </p>
            </div>

            <div>
              <h2 className="mb-1 text-[11px] font-bold uppercase tracking-wider text-outline print:text-black">
                Datos del Propietario / Tutor
              </h2>
              <p className="text-sm font-bold text-on-surface print:text-black">
                {owner.full_name || `${owner.first_name} ${owner.last_name}`}
              </p>
              <p className="text-on-surface-variant print:text-neutral-700">CI: {owner.ci}</p>
              <p className="text-on-surface-variant print:text-neutral-700">
                Teléfono: {owner.phone}
              </p>
            </div>
          </div>
        </section>

        {/* Prescription Rp. Body */}
        <section className="my-8">
          <div className="mb-4 flex items-center gap-2">
            <span className="font-serif text-3xl font-bold italic text-primary print:text-black">
              ℞
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-outline print:text-black">
              Prescripción e Indicaciones
            </span>
          </div>

          <div className="rounded-2xl border-2 border-primary/30 p-6 print:border-black">
            {/* Medication & Active Ingredient */}
            <div className="border-b border-surface-container-high/60 pb-4 print:border-black/30">
              <h3 className="text-xl font-bold text-on-surface print:text-black">
                {treatment.medication_name}
              </h3>
              {treatment.active_ingredient && (
                <p className="text-xs text-on-surface-variant print:text-neutral-700">
                  Principio activo: <span className="font-semibold">{treatment.active_ingredient}</span>
                </p>
              )}
              {treatment.is_manual && (
                <span className="mt-1 inline-block rounded bg-surface-container px-2 py-0.5 text-[10px] font-semibold text-on-surface-variant print:border print:border-black">
                  Medicamento fuera de catálogo
                </span>
              )}
            </div>

            {/* Dosification details */}
            <div className="grid grid-cols-2 gap-4 py-4 sm:grid-cols-4 border-b border-surface-container-high/60 print:border-black/30 text-xs">
              <div>
                <span className="text-outline print:text-neutral-700">Dosis prescrita:</span>
                <p className="text-sm font-bold text-primary print:text-black">
                  {treatment.dose_mg} mg
                  {treatment.dose_volume
                    ? ` (${treatment.dose_volume} ${treatment.dose_volume_unit || 'ml'})`
                    : ''}
                </p>
              </div>

              <div>
                <span className="text-outline print:text-neutral-700">Vía de administración:</span>
                <p className="text-sm font-bold text-on-surface print:text-black">
                  {treatment.route_label || treatment.route}
                </p>
              </div>

              <div>
                <span className="text-outline print:text-neutral-700">Frecuencia:</span>
                <p className="text-sm font-bold text-on-surface print:text-black">
                  {treatment.frequency}
                </p>
              </div>

              <div>
                <span className="text-outline print:text-neutral-700">Duración:</span>
                <p className="text-sm font-bold text-on-surface print:text-black">
                  {treatment.duration_days} días
                </p>
              </div>
            </div>

            {/* Instructions */}
            <div className="pt-4 text-xs">
              <span className="font-bold uppercase tracking-wider text-outline print:text-black">
                Indicaciones especiales y posología:
              </span>
              <p className="mt-2 text-sm leading-relaxed text-on-surface print:text-black">
                {treatment.instructions ||
                  'Administrar según la frecuencia indicada. No suspender antes de completar los días prescritos.'}
              </p>
            </div>
          </div>
        </section>

        {/* Signature & Stamp Footer */}
        <footer className="mt-16 pt-8 border-t border-surface-container-high/60 print:border-black/30">
          <div className="flex flex-col justify-between gap-12 sm:flex-row sm:items-end">
            <div className="max-w-xs text-[11px] text-on-surface-variant print:text-neutral-700">
              <p className="font-semibold text-on-surface print:text-black">
                Validez de la prescripción:
              </p>
              <p>
                Esta receta médica veterinaria es de uso exclusivo para el paciente indicado. No
                reutilizar sin autorización facultativa.
              </p>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="w-56 border-b border-black/40 pb-1 print:border-black"></div>
              <p className="mt-2 text-sm font-bold text-on-surface print:text-black">
                Dra./Dr. {vet?.name || 'Médico Veterinario'}
              </p>
              <p className="text-[11px] text-on-surface-variant print:text-neutral-700">
                Médico Veterinario Facultativo
              </p>
            </div>
          </div>
        </footer>
      </div>
      <FlashToast />
    </div>
  );
}
