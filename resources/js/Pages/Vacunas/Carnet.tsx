import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { EmailOwnerButton } from '../../Components/EmailOwnerButton';
import { FlashToast } from '../../Components/FlashToast';
import { ClinicInfo, Owner, PageProps, Pet, VaccineApplication } from '../../types';
import { parseDate } from '../../utils/formatters';

interface CarnetProps extends PageProps {
  clinic: ClinicInfo;
  pet: Pet & { current_weight?: number | null };
  owner: Owner;
  applications?: VaccineApplication[];
  message?: string | null;
}

export default function Carnet({
  clinic,
  pet,
  owner,
  applications = [],
  message,
}: CarnetProps) {
  const handlePrint = () => {
    window.print();
  };

  const ownerFullName =
    owner?.full_name ||
    `${owner?.first_name || ''} ${owner?.last_name || ''}`.trim() ||
    'Propietario';

  const petSpecies = pet?.species_label || pet?.species || 'Mascota';
  const petSex = pet?.sex_label || pet?.sex || '—';

  return (
    <div className="min-h-screen bg-surface py-8 text-on-surface antialiased print:bg-white print:py-0 print:text-black">
      <Head title={`Carnet de Vacunación - ${pet.name}`} />

      {/* Action Bar (hidden on print) */}
      <div className="no-print mx-auto mb-6 flex max-w-4xl items-center justify-between px-4">
        <Link
          href={`/mascotas/${pet.id}/historia`}
          className="inline-flex items-center gap-1.5 rounded-lg bg-surface-container px-3.5 py-2 text-xs font-semibold text-on-surface hover:bg-surface-container-high transition-colors"
        >
          <span className="material-symbols-outlined text-[16px]">arrow_back</span>
          <span>Volver al expediente</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
        {applications.length > 0 && <EmailOwnerButton url={`/mascotas/${pet.id}/carnet-vacunas/enviar`} email={owner.email} />}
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

      {/* Printable Sheet */}
      <div className="mx-auto max-w-4xl rounded-2xl border border-surface-container-high/80 bg-white p-8 shadow-md print:max-w-none print:rounded-none print:border-none print:p-0 print:shadow-none">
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
                  <span className="material-symbols-outlined text-[28px]">vaccines</span>
                </div>
              )}
              <div>
                <h1 className="text-xl font-bold tracking-tight text-primary print:text-black">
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
                Documento Oficial
              </span>
              <h2 className="mt-1 text-sm font-bold text-on-surface print:text-black">
                Carnet de Vacunación y Desparasitación
              </h2>
              <p className="text-xs text-on-surface-variant print:text-neutral-700">
                Fecha de emisión: {new Date().toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' })}
              </p>
            </div>
          </div>
        </header>

        {/* Patient & Owner Meta */}
        <section className="my-6 rounded-xl border border-surface-container-high/60 bg-surface-container-low/40 p-5 text-xs print:border-black/20 print:bg-neutral-50/50">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <h3 className="mb-1 text-[11px] font-bold uppercase tracking-wider text-outline print:text-black">
                Datos del Paciente
              </h3>
              <p className="text-base font-bold text-on-surface print:text-black">{pet.name}</p>
              <p className="text-on-surface-variant print:text-neutral-700">
                {petSpecies} · {pet.breed || 'Sin raza'} · {petSex}
              </p>
              <p className="text-on-surface-variant print:text-neutral-700">
                Edad: {pet.age_label || '—'} · Peso:{' '}
                {pet.current_weight ? `${pet.current_weight} kg` : 'Registrado en consulta'}
              </p>
            </div>

            <div>
              <h3 className="mb-1 text-[11px] font-bold uppercase tracking-wider text-outline print:text-black">
                Tutor / Propietario
              </h3>
              <p className="text-base font-bold text-on-surface print:text-black">{ownerFullName}</p>
              <p className="text-on-surface-variant print:text-neutral-700">CI: {owner.ci}</p>
              <p className="text-on-surface-variant print:text-neutral-700">
                Teléfono: {owner.phone} · Correo: {owner.email || '—'}
              </p>
            </div>
          </div>
        </section>

        {/* Applications List */}
        <section className="my-6">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wider text-primary print:text-black">
              Historial de Inmunizaciones y Refuerzos
            </h3>
            <span className="text-xs text-on-surface-variant print:text-neutral-700">
              Total aplicaciones: {applications.length}
            </span>
          </div>

          {applications.length > 0 ? (
            <div className="overflow-hidden rounded-xl border border-surface-container-high print:border-black">
              <table className="w-full text-left text-xs">
                <thead className="bg-surface-container-low text-[11px] font-bold uppercase text-on-surface-variant print:border-b print:border-black print:bg-neutral-100 print:text-black">
                  <tr>
                    <th className="p-3">Fecha</th>
                    <th className="p-3">Biológico / Vacuna</th>
                    <th className="p-3">Tipo</th>
                    <th className="p-3">Dosis</th>
                    <th className="p-3">Lote</th>
                    <th className="p-3">Próximo Refuerzo</th>
                    <th className="p-3">Médico Veterinario</th>
                    <th className="no-print p-3 text-right">Certificado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container-high/60 print:divide-black/20">
                  {applications.map((app) => (
                    <tr key={app.id} className="hover:bg-surface-container-low/30 print:hover:bg-transparent">
                      <td className="p-3 font-semibold text-on-surface print:text-black">
                        {app.applied_at
                          ? parseDate(app.applied_at).toLocaleDateString('es-ES', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })
                          : '—'}
                      </td>
                      <td className="p-3 font-bold text-on-surface print:text-black">
                        {app.vaccine?.name || 'Vacuna'}
                      </td>
                      <td className="p-3 text-on-surface-variant print:text-neutral-800">
                        {app.vaccine?.product_type_label || (app.vaccine?.product_type === 'vacuna' ? 'Vacuna' : 'Antiparasitario')}
                      </td>
                      <td className="p-3 font-medium text-on-surface print:text-black">
                        Dosis #{app.dose_number}
                      </td>
                      <td className="p-3 font-mono text-[11px] text-on-surface-variant print:text-black">
                        {app.lot_number}
                      </td>
                      <td className="p-3">
                        {app.scheme_complete ? (
                          <span className="inline-block rounded-md bg-secondary-container px-2 py-0.5 text-[11px] font-bold text-on-secondary-container print:border print:border-black print:bg-white print:text-black">
                            Esquema completo
                          </span>
                        ) : app.next_dose_date ? (
                          <span className="font-semibold text-primary print:text-black">
                            {parseDate(app.next_dose_date).toLocaleDateString('es-ES', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </span>
                        ) : (
                          <span className="text-on-surface-variant print:text-neutral-700">Sin fecha</span>
                        )}
                      </td>
                      <td className="p-3 text-on-surface print:text-black">
                        {app.vet?.name || 'Médico Veterinario'}
                      </td>
                      <td className="no-print p-3 text-right">
                        <Link
                          href={app.certificate_url || `/vacunas/${app.id}/certificado`}
                          className="inline-flex items-center gap-1 rounded bg-surface-container px-2 py-1 text-[11px] font-semibold text-primary hover:bg-surface-container-high transition-colors"
                        >
                          <span className="material-symbols-outlined text-[13px]">verified</span>
                          <span>Certificado</span>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-surface-container-high p-8 text-center text-sm text-on-surface-variant print:border-black print:text-black">
              <span className="material-symbols-outlined mb-2 text-[32px] text-outline">vaccines</span>
              <p className="font-semibold">{message || 'El paciente no registra vacunas aplicadas'}</p>
            </div>
          )}
        </section>

        {/* Footer Signature Block */}
        <footer className="mt-12 border-t border-surface-container-high/60 pt-6 print:border-black/30">
          <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-end">
            <div className="max-w-sm text-[11px] text-on-surface-variant print:text-neutral-700">
              <p className="font-semibold text-on-surface print:text-black">Control de Inmunizaciones:</p>
              <p>
                Documento emitido conforme al protocolo clínico veterinario oficial. Conserve este carnet
                para los controles de refuerzo y acreditación ante autoridades sanitarias.
              </p>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="w-56 border-b border-black/40 pb-1 print:border-black"></div>
              <p className="mt-2 text-xs font-bold text-on-surface print:text-black">
                Firma y Sello Facultativo
              </p>
              <p className="text-[10px] text-on-surface-variant print:text-neutral-700">
                Clínica Veterinaria VetCare
              </p>
            </div>
          </div>
        </footer>
      </div>
      <FlashToast />
    </div>
  );
}
