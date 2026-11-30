import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { EmailOwnerButton } from '../../Components/EmailOwnerButton';
import { FlashToast } from '../../Components/FlashToast';
import { Charge, ClinicSettings, PageProps } from '../../types';
import { formatDate, formatDateTime, formatMoney } from '../../utils/formatters';

interface ComprobanteProps extends PageProps {
  clinic: ClinicSettings;
  charge: Charge;
  issued_at: string;
}

export default function Comprobante({ clinic, charge, issued_at }: ComprobanteProps) {
  const handlePrint = () => {
    window.print();
  };

  const discountNum = charge.discount_amount ? parseFloat(charge.discount_amount) : 0;
  const hasDiscount = !isNaN(discountNum) && discountNum > 0;
  const balanceNum = parseFloat(charge.balance || '0');

  return (
    <div className="min-h-screen bg-surface py-8 text-on-surface antialiased print:bg-white print:py-0 print:text-black">
      <Head title={`Comprobante de Cobro #${charge.id.toString().padStart(6, '0')} - ${charge.pet.name}`} />

      {/* Top Action Bar (hidden on print) */}
      <div className="no-print mx-auto mb-6 flex max-w-3xl items-center justify-between px-4">
        <Link
          href="/caja"
          className="inline-flex items-center gap-1.5 rounded-lg bg-surface-container px-3.5 py-2 text-xs font-semibold text-on-surface hover:bg-surface-container-high transition-colors"
        >
          <span className="material-symbols-outlined text-[16px]">arrow_back</span>
          <span>Volver a caja</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
        <EmailOwnerButton url={`/cobros/${charge.id}/comprobante/enviar`} email={charge.owner.email ?? ''} />
        <button
          type="button"
          onClick={handlePrint}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-on-primary shadow-sm hover:bg-primary/90 transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">print</span>
          <span>Imprimir comprobante</span>
        </button>
        </div>
      </div>

      {/* Printable Sheet */}
      <div className="mx-auto max-w-3xl rounded-2xl border border-surface-container-high/80 bg-white p-8 shadow-md print:max-w-none print:rounded-none print:border-none print:p-0 print:shadow-none">
        {/* Clinic Header */}
        <header className="border-b-2 border-primary/20 pb-6 print:border-black/30">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div className="flex items-center gap-3">
              {clinic?.logo_url ? (
                <img
                  src={clinic.logo_url}
                  alt={clinic?.name || 'Logo de la clínica'}
                  className="h-14 w-14 rounded-2xl object-contain border border-surface-container-high/60 p-1 print:border print:border-black"
                />
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-on-primary print:border print:border-black">
                  <span className="material-symbols-outlined text-[32px]">point_of_sale</span>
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
              <span className="inline-block rounded-md bg-primary/10 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-primary print:border print:border-black print:bg-white print:text-black">
                Comprobante de Cobro
              </span>
              <p className="mt-1 font-mono text-xs font-bold text-on-surface print:text-black">
                Folio: #{charge.id.toString().padStart(6, '0')}
              </p>
              <p className="text-xs text-on-surface-variant print:text-neutral-700">
                Fecha: {formatDate(issued_at)}
              </p>
              <p className="text-xs text-on-surface-variant print:text-neutral-700">
                Estado:{' '}
                <strong className="text-on-surface print:text-black">
                  {charge.payment_status_label}
                </strong>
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
              <p className="text-sm font-bold text-on-surface print:text-black">
                {charge.pet.name}
              </p>
              <p className="text-on-surface-variant print:text-neutral-700">
                Atención correspondiente a Consulta Médica #{charge.consultation_id}
              </p>
            </div>

            <div>
              <h2 className="mb-1 text-[11px] font-bold uppercase tracking-wider text-outline print:text-black">
                Datos del Propietario / Tutor
              </h2>
              <p className="text-sm font-bold text-on-surface print:text-black">
                {charge.owner.full_name}
              </p>
              <p className="text-on-surface-variant print:text-neutral-700">
                ID Tutor: #{charge.owner.id}
              </p>
            </div>
          </div>
        </section>

        {/* Services Line Items */}
        <section className="my-6">
          <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-outline print:text-black">
            Servicios Prestados
          </h2>

          <div className="overflow-hidden rounded-xl border border-surface-container-high/80 print:border-black/30">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-container-low uppercase tracking-wider text-on-surface-variant font-semibold print:bg-neutral-100 print:text-black">
                <tr>
                  <th className="p-3">Concepto / Servicio</th>
                  <th className="p-3 text-right">Precio Unitario</th>
                  <th className="p-3 text-center">Cant.</th>
                  <th className="p-3 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container-high/40 print:divide-black/20">
                {charge.items.map((item, idx) => (
                  <tr key={idx}>
                    <td className="p-3 font-medium text-on-surface print:text-black">
                      {item.service_name}
                    </td>
                    <td className="p-3 text-right text-on-surface-variant print:text-neutral-700">
                      {formatMoney(item.unit_price)}
                    </td>
                    <td className="p-3 text-center font-semibold text-on-surface print:text-black">
                      {item.quantity}
                    </td>
                    <td className="p-3 text-right font-bold text-on-surface print:text-black">
                      {formatMoney(item.line_total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Totals & Discount Breakdown */}
        <section className="my-6 flex justify-end">
          <div className="w-full max-w-xs space-y-2 text-xs">
            <div className="flex justify-between text-on-surface-variant print:text-neutral-700">
              <span>Subtotal:</span>
              <span className="font-semibold text-on-surface print:text-black">
                {formatMoney(charge.subtotal)}
              </span>
            </div>

            {hasDiscount && (
              <div className="rounded-lg bg-amber-50 p-2 text-amber-950 border border-amber-200 print:border-black/20 print:bg-transparent">
                <div className="flex justify-between font-bold">
                  <span>Descuento autorizado:</span>
                  <span>- {formatMoney(charge.discount_amount)}</span>
                </div>
                {charge.discount_reason && (
                  <p className="mt-1 text-[11px] text-amber-800 print:text-neutral-700">
                    Motivo: {charge.discount_reason}
                  </p>
                )}
                {charge.discount_authorized_by && (
                  <p className="text-[10px] text-amber-700 print:text-neutral-600">
                    Autorizado por: {charge.discount_authorized_by.name}
                  </p>
                )}
              </div>
            )}

            <div className="flex justify-between border-t-2 border-primary/20 pt-2 text-sm font-bold text-primary print:border-black print:text-black">
              <span>Total a cobrar:</span>
              <span>{formatMoney(charge.total)}</span>
            </div>

            <div className="flex justify-between text-on-surface-variant print:text-neutral-700">
              <span>Monto pagado a la fecha:</span>
              <span className="font-semibold text-on-surface print:text-black">
                {formatMoney(charge.paid_total)}
              </span>
            </div>

            <div className="flex justify-between border-t border-surface-container-high pt-2 text-sm font-bold text-on-surface print:text-black">
              <span>Saldo pendiente:</span>
              <span className={balanceNum > 0 ? 'text-amber-700' : 'text-secondary'}>
                {formatMoney(charge.balance)}
              </span>
            </div>
          </div>
        </section>

        {/* Payments History */}
        {charge.payments && charge.payments.length > 0 && (
          <section className="my-6">
            <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-outline print:text-black">
              Pagos Registrados
            </h2>
            <div className="overflow-hidden rounded-xl border border-surface-container-high/80 print:border-black/30">
              <table className="w-full text-left text-xs">
                <thead className="bg-surface-container-low uppercase tracking-wider text-on-surface-variant font-semibold print:bg-neutral-100 print:text-black">
                  <tr>
                    <th className="p-2.5">Fecha y Hora</th>
                    <th className="p-2.5">Método de Pago</th>
                    <th className="p-2.5">Cajero(a)</th>
                    <th className="p-2.5 text-right">Monto</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container-high/40 print:divide-black/20">
                  {charge.payments.map((p) => (
                    <tr key={p.id}>
                      <td className="p-2.5 text-on-surface print:text-black">
                        {formatDateTime(p.paid_at)}
                      </td>
                      <td className="p-2.5 font-semibold text-on-surface print:text-black">
                        {p.method_label}
                        {p.cash_received && (
                          <span className="block text-[11px] font-normal text-on-surface-variant print:text-neutral-700">
                            Recibido {formatMoney(p.cash_received)} · Cambio {formatMoney(p.change ?? '0')}
                          </span>
                        )}
                      </td>
                      <td className="p-2.5 text-on-surface-variant print:text-neutral-700">
                        {p.receptionist.name}
                      </td>
                      <td className="p-2.5 text-right font-bold text-on-surface print:text-black">
                        {formatMoney(p.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Signatures Footer */}
        <footer className="mt-12 border-t border-surface-container-high/60 pt-8 print:mt-16 print:border-black/30">
          <div className="grid grid-cols-2 gap-8 text-center text-xs">
            <div>
              <div className="mx-auto mb-2 w-48 border-b border-outline/50 print:border-black" />
              <p className="font-bold text-on-surface print:text-black">Firma Cajero(a) Responsable</p>
              <p className="text-[11px] text-on-surface-variant print:text-neutral-700">
                VetCare OS · Sistema de Gestión Veterinaria
              </p>
            </div>

            <div>
              <div className="mx-auto mb-2 w-48 border-b border-outline/50 print:border-black" />
              <p className="font-bold text-on-surface print:text-black">Conformidad del Cliente</p>
              <p className="text-[11px] text-on-surface-variant print:text-neutral-700">
                {charge.owner.full_name}
              </p>
            </div>
          </div>

          <p className="mt-8 text-center text-[10px] text-outline print:text-neutral-600">
            Documento de control interno emitido por {clinic?.name || 'VetCare OS'}. Los importes están expresados en Bolivianos (Bs).
          </p>
        </footer>
      </div>
      <FlashToast />
    </div>
  );
}
