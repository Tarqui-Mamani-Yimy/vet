import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { ClinicInfo, Owner, PageProps, Pet, VaccineApplication } from '../../types';
import { parseDate } from '../../utils/formatters';

interface CertificadoProps extends PageProps {
  clinic: ClinicInfo;
  pet: Pet;
  owner: Owner;
  application: VaccineApplication;
  issued_at?: string;
}

export default function Certificado({
  clinic,
  pet,
  owner,
  application,
  issued_at,
}: CertificadoProps) {
  const handlePrint = () => {
    window.print();
  };

  const formattedDate = issued_at
    ? parseDate(issued_at).toLocaleDateString('es-ES', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      })
    : new Date().toLocaleDateString('es-ES', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      });

  const appliedDateFormatted = application?.applied_at
    ? parseDate(application.applied_at).toLocaleDateString('es-ES', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      })
    : '—';

  const nextDoseFormatted = application?.next_dose_date
    ? parseDate(application.next_dose_date).toLocaleDateString('es-ES', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      })
    : null;

  const ownerFullName =
    owner?.full_name ||
    `${owner?.first_name || ''} ${owner?.last_name || ''}`.trim() ||
    'Propietario';

  const petSpecies = pet?.species_label || pet?.species || 'Mascota';
  const petSex = pet?.sex_label || pet?.sex || '—';

  return (
    <div className="min-h-screen bg-surface py-8 text-on-surface antialiased print:bg-white print:py-0 print:text-black">
      <Head title={`Certificado de Vacunación - ${application?.vaccine?.name || 'Vacuna'} - ${pet.name}`} />

      {/* Top Action Bar (hidden on print) */}
      <div className="no-print mx-auto mb-6 flex max-w-3xl items-center justify-between px-4">
        <Link
          href={`/mascotas/${pet.id}/carnet-vacunas`}
          className="inline-flex items-center gap-1.5 rounded-lg bg-surface-container px-3.5 py-2 text-xs font-semibold text-on-surface hover:bg-surface-container-high transition-colors"
        >
          <span className="material-symbols-outlined text-[16px]">arrow_back</span>
          <span>Volver al carnet</span>
        </Link>

        <button
          type="button"
          onClick={handlePrint}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-on-primary shadow-sm hover:bg-primary/90 transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">print</span>
          <span>Imprimir / Guardar PDF</span>
        </button>
      </div>

      {/* Certificate Sheet */}
      <div className="mx-auto max-w-3xl rounded-2xl border-2 border-primary/30 bg-white p-10 shadow-md print:max-w-none print:rounded-none print:border print:border-black print:p-8 print:shadow-none">
        {/* Clinic Header */}
        <header className="border-b-2 border-primary/20 pb-6 print:border-black/30">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div className="flex items-center gap-3">
              {clinic?.logo_url ? (
                <img
                  src={clinic.logo_url}
                  alt={clinic?.name || 'Logo de la clínica'}
                  className="h-14 w-14 rounded-2xl object-contain border border-surface-container-high/60 p-0.5 print:border print:border-black"
                />
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-on-primary print:border print:border-black">
                  <span className="material-symbols-outlined text-[32px]">verified</span>
                </div>
              )}
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-primary print:text-black">
                  {clinic?.name || 'Clínica Veterinaria VetCare'}
                </h1>
                <p className="text-xs text-on-surface-variant print:text-neutral-700">
                  {clinic?.address || 'Dirección de la clínica veterinaria'}
                </p>
                <p className="text-xs text-on-surface-variant print:text-neutral-700">
                  NIT: {clinic?.nit || '—'} · Teléfono: {clinic?.phone || '—'}
                </p>
              </div>
            </div>

            <div className="text-left sm:text-right">
              <span className="inline-block rounded-md bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary print:border print:border-black print:bg-white print:text-black">
                Certificación Oficial
              </span>
              <p className="mt-1 font-mono text-xs text-on-surface-variant print:text-neutral-700">
                Folio: CERT-VAC-{application.id.toString().padStart(6, '0')}
              </p>
              <p className="text-xs text-on-surface-variant print:text-neutral-700">
                Fecha: {formattedDate}
              </p>
            </div>
          </div>
        </header>

        {/* Certificate Title */}
        <div className="my-8 text-center">
          <h2 className="text-2xl font-extrabold uppercase tracking-wide text-on-surface print:text-black">
            Certificado de Vacunación Veterinaria
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-xs leading-relaxed text-on-surface-variant print:text-neutral-800">
            El Médico Veterinario que suscribe certifica que en las instalaciones clínicas y bajo
            estrictas normas sanitarias se procedió a la administración facultativa del biológico
            que se detalla a continuación al siguiente paciente:
          </p>
        </div>

        {/* Patient & Owner Box */}
        <section className="mb-6 rounded-xl border border-surface-container-high/60 bg-surface-container-low/40 p-5 text-xs print:border-black/20 print:bg-neutral-50/50">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <h3 className="mb-1 text-[11px] font-bold uppercase tracking-wider text-outline print:text-black">
                Identificación del Paciente
              </h3>
              <p className="text-lg font-bold text-on-surface print:text-black">{pet.name}</p>
              <p className="text-on-surface-variant print:text-neutral-700">
                Especie: <strong className="text-on-surface print:text-black">{petSpecies}</strong> · Raza: {pet.breed || 'Sin raza'}
              </p>
              <p className="text-on-surface-variant print:text-neutral-700">
                Sexo: {petSex} · Edad: {pet.age_label || '—'} · Color: {pet.color || '—'}
              </p>
              {pet.distinguishing_marks && (
                <p className="text-on-surface-variant print:text-neutral-700">
                  Señas particulares: {pet.distinguishing_marks}
                </p>
              )}
            </div>

            <div>
              <h3 className="mb-1 text-[11px] font-bold uppercase tracking-wider text-outline print:text-black">
                Tutor / Responsable
              </h3>
              <p className="text-base font-bold text-on-surface print:text-black">{ownerFullName}</p>
              <p className="text-on-surface-variant print:text-neutral-700">Cédula de Identidad: {owner.ci}</p>
              <p className="text-on-surface-variant print:text-neutral-700">Teléfono: {owner.phone}</p>
              <p className="text-on-surface-variant print:text-neutral-700">Correo: {owner.email || '—'}</p>
            </div>
          </div>
        </section>

        {/* Biological Application Detail Box */}
        <section className="mb-8 rounded-2xl border-2 border-primary/20 p-6 text-xs print:border-black">
          <div className="mb-4 border-b border-surface-container-high/60 pb-3 print:border-black/30">
            <span className="text-[11px] font-bold uppercase tracking-wider text-primary print:text-black">
              Detalle del Biológico Administrado
            </span>
            <h3 className="mt-1 text-xl font-bold text-on-surface print:text-black">
              {application.vaccine?.name}
            </h3>
            <p className="text-xs text-on-surface-variant print:text-neutral-700">
              Tipo: {application.vaccine?.product_type_label || (application.vaccine?.product_type === 'vacuna' ? 'Vacuna' : 'Antiparasitario')}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 border-b border-surface-container-high/60 pb-4 print:border-black/30">
            <div>
              <span className="text-outline print:text-neutral-700">Fecha de aplicación:</span>
              <p className="mt-0.5 text-sm font-bold text-primary print:text-black">
                {appliedDateFormatted}
              </p>
            </div>

            <div>
              <span className="text-outline print:text-neutral-700">Número de lote:</span>
              <p className="mt-0.5 font-mono text-sm font-bold text-on-surface print:text-black">
                {application.lot_number}
              </p>
            </div>

            <div>
              <span className="text-outline print:text-neutral-700">Dosis administrada:</span>
              <p className="mt-0.5 text-sm font-bold text-on-surface print:text-black">
                Dosis #{application.dose_number}
              </p>
            </div>

            <div>
              <span className="text-outline print:text-neutral-700">Próximo refuerzo:</span>
              <p className="mt-0.5 text-sm font-bold text-secondary print:text-black">
                {application.scheme_complete
                  ? 'Esquema completo'
                  : nextDoseFormatted || 'Por determinar'}
              </p>
            </div>
          </div>

          {/* Observations */}
          <div className="pt-4">
            <span className="font-bold uppercase tracking-wider text-outline print:text-black">
              Observaciones facultativas:
            </span>
            <p className="mt-1 text-sm leading-relaxed text-on-surface print:text-black">
              {application.notes || 'Paciente tolera la aplicación sin reacciones adversas inmediatas.'}
            </p>
          </div>
        </section>

        {/* Veterinarian Signature & Stamp Footer */}
        <footer className="mt-12 border-t border-surface-container-high/60 pt-8 print:border-black/30">
          <div className="flex flex-col justify-between gap-10 sm:flex-row sm:items-end">
            <div className="max-w-xs text-[11px] text-on-surface-variant print:text-neutral-700">
              <p className="font-semibold text-on-surface print:text-black">Acreditación Sanitaria:</p>
              <p>
                Este certificado da fe de la inmunización registrada y es válido para traslados,
                viajes y constancias sanitarias conforme a la normativa vigente.
              </p>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="w-60 border-b border-black/40 pb-1 print:border-black"></div>
              <p className="mt-2 text-sm font-bold text-on-surface print:text-black">
                Dra./Dr. {application.vet?.name || 'Médico Veterinario'}
              </p>
              <p className="text-[11px] text-on-surface-variant print:text-neutral-700">
                Médico Veterinario Facultativo
              </p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
