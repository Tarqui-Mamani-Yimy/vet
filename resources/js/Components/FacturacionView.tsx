import React, { useState } from 'react';
import { Invoice } from '../types';
import { RequirePermission } from '../auth/RequirePermission';

interface FacturacionViewProps {
  invoices: Invoice[];
  onOpenNotice: (title: string, desc: string) => void;
}

export const FacturacionView: React.FC<FacturacionViewProps> = ({ invoices, onOpenNotice }) => {
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  const totalToday = invoices
    .filter((i) => i.status === 'Cobrado')
    .reduce((acc, curr) => acc + curr.total, 0);

  return (
    <div className="flex flex-col w-full pb-space-2xl">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-md mb-space-lg">
        <div>
          <div className="flex items-center gap-space-xs text-secondary mb-space-2xs">
            <span className="material-symbols-outlined text-[18px]">receipt_long</span>
            <span className="font-label-md text-label-md uppercase tracking-wider text-secondary font-bold">
              Gestión Económica &amp; Terminal TPV
            </span>
          </div>
          <h1 className="font-display-lg text-display-lg text-on-surface">Facturación &amp; Caja</h1>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Cierre diario, emisión de facturas simplificadas y cobros veterinarios
          </p>
        </div>

        <RequirePermission permission="billing.manage">
          <button
            onClick={() =>
              onOpenNotice(
                'Emitir Factura Simplificada',
                'Seleccione paciente y tutor para cargar conceptos de consulta, pruebas diagnósticas o fármacos dispensados (RU-REC-09).'
              )
            }
            className="flex items-center gap-2 px-4 py-2 bg-primary text-on-primary rounded-lg font-semibold text-sm hover:bg-primary-container transition-colors shadow-xs cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">add_circle</span>
            <span>+ Nueva Factura</span>
          </button>
        </RequirePermission>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md mb-space-lg">
        <div className="p-space-md rounded-xl bg-surface-container-lowest border border-surface-container-high/60 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs uppercase font-semibold text-outline">Total Recaudado Hoy</span>
            <div className="text-2xl font-bold text-on-surface mt-1">{totalToday.toFixed(2)} €</div>
            <span className="text-xs text-secondary font-medium">3 operaciones registradas</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-primary-fixed flex items-center justify-center text-primary">
            <span className="material-symbols-outlined text-[24px]">payments</span>
          </div>
        </div>

        <div className="p-space-md rounded-xl bg-surface-container-lowest border border-surface-container-high/60 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs uppercase font-semibold text-outline">Cobros por TPV (Tarjeta)</span>
            <div className="text-2xl font-bold text-on-surface mt-1">248.50 €</div>
            <span className="text-xs text-on-surface-variant font-medium">85% del volumen</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-secondary-container flex items-center justify-center text-on-secondary-container">
            <span className="material-symbols-outlined text-[24px]">credit_card</span>
          </div>
        </div>

        <div className="p-space-md rounded-xl bg-surface-container-lowest border border-surface-container-high/60 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs uppercase font-semibold text-outline">Efectivo en Caja</span>
            <div className="text-2xl font-bold text-on-surface mt-1">43.50 €</div>
            <span className="text-xs text-on-surface-variant font-medium">Fondo inicial: 150.00 €</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-surface-container flex items-center justify-center text-primary">
            <span className="material-symbols-outlined text-[24px]">point_of_sale</span>
          </div>
        </div>
      </div>

      {/* Invoices List */}
      <div className="bg-surface-container-lowest rounded-2xl shadow-xs border border-surface-container-high/60 overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface-container-low text-xs uppercase font-semibold text-on-surface-variant">
            <tr>
              <th className="p-4">Nº Factura &amp; Fecha</th>
              <th className="p-4">Tutor &amp; Paciente</th>
              <th className="p-4">Conceptos Principales</th>
              <th className="p-4">Método de Pago</th>
              <th className="p-4 text-right">Importe Total</th>
              <th className="p-4 text-right">Acción</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-container-high/30">
            {invoices.map((inv) => (
              <tr key={inv.id} className="hover:bg-surface-container-low/50 transition-colors">
                <td className="p-4">
                  <div className="font-bold text-on-surface">{inv.number}</div>
                  <div className="text-xs text-outline">{inv.date}</div>
                </td>
                <td className="p-4">
                  <div className="font-bold text-on-surface">{inv.clientName}</div>
                  <div className="text-xs text-secondary">{inv.petName}</div>
                </td>
                <td className="p-4 max-w-xs text-xs text-on-surface-variant">
                  {inv.items.map((it) => it.description).join(' • ')}
                </td>
                <td className="p-4">
                  <span className="px-2.5 py-1 rounded-full bg-surface-container text-xs font-semibold text-on-surface">
                    {inv.paymentMethod}
                  </span>
                </td>
                <td className="p-4 text-right font-bold text-base text-primary">
                  {inv.total.toFixed(2)} €
                </td>
                <td className="p-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => setSelectedInvoice(inv)}
                      className="px-3 py-1.5 rounded-lg bg-surface-container text-primary font-semibold text-xs hover:bg-surface-container-high cursor-pointer"
                    >
                      Ver Recibo
                    </button>
                    <RequirePermission permission="billing.manage">
                      <button
                        onClick={() =>
                          onOpenNotice(
                            `Registrar Cobro: ${inv.number}`,
                            `Registro de cobro de ${inv.total.toFixed(2)} € para ${inv.clientName} (${inv.petName}) (RU-REC-09).`
                          )
                        }
                        className="px-2.5 py-1.5 rounded-lg bg-primary-container text-on-primary font-semibold text-xs hover:bg-primary transition-colors cursor-pointer shadow-2xs"
                        title="Registrar cobro de servicios (RU-REC-09)"
                      >
                        Cobrar
                      </button>
                    </RequirePermission>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Invoice Details Modal */}
      {selectedInvoice && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest rounded-2xl max-w-md w-full p-6 shadow-2xl border border-surface-container-high relative">
            <div className="flex items-center justify-between pb-3 border-b border-surface-container-high/60">
              <div>
                <h3 className="font-bold text-base text-on-surface">{selectedInvoice.number}</h3>
                <span className="text-xs text-outline">{selectedInvoice.date}</span>
              </div>
              <button
                onClick={() => setSelectedInvoice(null)}
                className="p-1 rounded-full hover:bg-surface-container text-outline"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="py-4 space-y-3 text-xs">
              <div className="p-3 rounded-lg bg-surface-container-low flex justify-between items-center">
                <div>
                  <span className="font-bold text-on-surface block">
                    Tutor: {selectedInvoice.clientName}
                  </span>
                  <span className="text-on-surface-variant">{selectedInvoice.petName}</span>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-bold text-[10px]">
                  {selectedInvoice.status}
                </span>
              </div>

              <div className="divide-y divide-surface-container-high/40">
                {selectedInvoice.items.map((it, idx) => (
                  <div key={idx} className="py-2 flex justify-between items-center">
                    <div>
                      <span className="font-medium text-on-surface block">{it.description}</span>
                      <span className="text-outline text-[11px]">
                        {it.quantity} x {it.unitPrice.toFixed(2)} €
                      </span>
                    </div>
                    <span className="font-bold text-on-surface">{it.total.toFixed(2)} €</span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-surface-container-high/60 flex justify-between items-center font-bold text-sm">
                <span>Total Facturado:</span>
                <span className="text-primary text-base">{selectedInvoice.total.toFixed(2)} €</span>
              </div>
            </div>

            <div className="pt-3 border-t border-surface-container-high/60 flex justify-between items-center flex-wrap gap-2">
              <span className="text-xs text-outline font-medium">
                Pago con {selectedInvoice.paymentMethod}
              </span>
              <div className="flex items-center gap-2">
                <RequirePermission permission="billing.manage">
                  <button
                    onClick={() => {
                      onOpenNotice(
                        `Cobro Confirmado: ${selectedInvoice.number}`,
                        `Pago de ${selectedInvoice.total.toFixed(2)} € liquidado con éxito en caja mediante ${selectedInvoice.paymentMethod} (RU-REC-09).`
                      );
                    }}
                    className="px-3.5 py-2 rounded-lg bg-secondary text-on-secondary font-semibold text-xs hover:bg-secondary/90 transition-colors cursor-pointer"
                  >
                    Registrar Cobro
                  </button>
                </RequirePermission>
                <button
                  onClick={() => {
                    window.print();
                  }}
                  className="px-4 py-2 rounded-lg bg-primary text-on-primary font-semibold text-xs hover:bg-primary-container cursor-pointer"
                >
                  Imprimir Recibo
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
