import React, { useState } from 'react';
import { PharmacyItem } from '../types';
import { useRole } from '../auth/RoleContext';
import { RequirePermission } from '../auth/RequirePermission';

interface FarmaciaViewProps {
  stockList: PharmacyItem[];
  onOpenReorder: () => void;
  onOpenNotice: (title: string, desc: string) => void;
}

export const FarmaciaView: React.FC<FarmaciaViewProps> = ({
  stockList,
  onOpenReorder,
  onOpenNotice,
}) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('Todas');
  const { can } = useRole();
  const hasCatalogView = can('catalog.view');

  const filtered = stockList.filter((item) => {
    const matchCat = category === 'Todas' || item.category === category;
    const matchSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.code.toLowerCase().includes(search.toLowerCase()) ||
      item.location.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div className="flex flex-col w-full pb-space-2xl">
      {!hasCatalogView && (
        <div className="w-full p-4 rounded-xl bg-surface-container-low border border-surface-container-high/60 text-on-surface-variant flex items-center gap-3 mb-space-md">
          <span className="material-symbols-outlined text-[24px] text-error">lock</span>
          <div>
            <h4 className="font-bold text-sm text-on-surface">Vista restringida</h4>
            <p className="text-xs">No cuenta con permisos para consultar el catálogo de farmacia (RU-ADM-04).</p>
          </div>
        </div>
      )}
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-md mb-space-lg">
        <div>
          <div className="flex items-center gap-space-xs text-secondary mb-space-2xs">
            <span className="material-symbols-outlined text-[18px]">vaccines</span>
            <span className="font-label-md text-label-md uppercase tracking-wider text-secondary font-bold">
              Farmacia Hospitalaria &amp; Trazabilidad de Lotes
            </span>
          </div>
          <h1 className="font-display-lg text-display-lg text-on-surface">Farmacia &amp; Stock</h1>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Control de biológicos, anestésicos y stock en cadena de frío
          </p>
        </div>

        <div className="flex items-center gap-2">
          <RequirePermission permission="catalog.medicines.manage">
            <button
              onClick={onOpenReorder}
              className="flex items-center gap-2 px-4 py-2 bg-error text-on-error rounded-lg font-semibold text-sm hover:opacity-90 transition-opacity shadow-xs cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">local_shipping</span>
              <span>Repedir Pedido Urgente</span>
            </button>
          </RequirePermission>
          <RequirePermission permission="catalog.medicines.manage">
            <button
              onClick={() =>
                onOpenNotice(
                  'Nuevo Ingreso de Lote Farmacéutico',
                  'Lectura de albarán o código DataMatrix 2D de medicamentos veterinarios para incorporación directa al stock (RU-ADM-04).'
                )
              }
              className="flex items-center gap-2 px-4 py-2 bg-primary text-on-primary rounded-lg font-semibold text-sm hover:bg-primary-container transition-colors shadow-xs cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">add_box</span>
              <span>+ Entrada de Stock</span>
            </button>
          </RequirePermission>
        </div>
      </div>

      {/* Critical Banner if any item has critical stock */}
      <div className="p-4 rounded-xl bg-error-container text-on-error-container mb-space-lg flex items-center justify-between border border-error/30">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-error text-[28px]">
            notification_important
          </span>
          <div>
            <h4 className="font-bold text-sm">Alerta de Reposición Urgente: Vacuna Felina Triple</h4>
            <p className="text-xs text-on-error-container/90">
              Quedan únicamente 3 viales monodosis en el refrigerador Box Farmacia B. Punto de
              reorden: 10 unidades.
            </p>
          </div>
        </div>
        <RequirePermission permission="catalog.medicines.manage">
          <button
            onClick={onOpenReorder}
            className="px-3.5 py-1.5 bg-primary text-on-primary rounded-lg text-xs font-bold hover:bg-primary-container transition-colors shadow-xs cursor-pointer"
          >
            Tramitar Pedido
          </button>
        </RequirePermission>
      </div>

      {/* Filters */}
      <div className="bg-surface-container-lowest p-space-md rounded-2xl shadow-xs border border-surface-container-high/60 mb-space-md flex flex-col sm:flex-row items-center justify-between gap-space-sm">
        <div className="relative flex-1 w-full sm:w-auto">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[20px]">
            search
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por fármaco, principio activo, lote o ubicación..."
            className="w-full h-10 pl-10 pr-3 rounded-lg bg-surface-container-low text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs text-outline font-semibold">Categoría:</span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="bg-surface-container-low px-3 py-2 rounded-lg text-xs font-semibold text-on-surface border border-surface-container-high/40 focus:outline-none"
          >
            <option value="Todas">Todas las categorías</option>
            <option value="Biológico / Vacuna">Biológico / Vacuna</option>
            <option value="Antiparasitario">Antiparasitario</option>
            <option value="Antiinflamatorio / Analgésico">Antiinflamatorio / Analgésico</option>
          </select>
        </div>
      </div>

      {/* Stock Table */}
      <div className="bg-surface-container-lowest rounded-2xl shadow-xs border border-surface-container-high/60 overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface-container-low text-xs uppercase font-semibold text-on-surface-variant">
            <tr>
              <th className="p-4">Medicamento / Biológico</th>
              <th className="p-4">Categoría</th>
              <th className="p-4">Stock Actual</th>
              <th className="p-4">Lote &amp; Caducidad</th>
              <th className="p-4">Ubicación</th>
              <th className="p-4 text-right">Precio PVP</th>
              <th className="p-4 text-right">Acción</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-container-high/30">
            {filtered.map((item) => (
              <tr key={item.id} className="hover:bg-surface-container-low/50 transition-colors">
                <td className="p-4">
                  <div className="font-bold text-on-surface">{item.name}</div>
                  <div className="text-xs text-outline font-mono">{item.code}</div>
                </td>
                <td className="p-4">
                  <span className="px-2 py-1 rounded bg-surface-container text-xs font-medium text-on-surface">
                    {item.category}
                  </span>
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-2">
                    <span
                      className={`font-bold text-base ${
                        item.stock <= item.minStock ? 'text-error' : 'text-on-surface'
                      }`}
                    >
                      {item.stock} {item.unit}
                    </span>
                    {item.stock <= item.minStock && (
                      <span className="px-2 py-0.5 rounded-full bg-error-container text-on-error-container text-[10px] font-bold">
                        Crítico
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-outline">Mínimo: {item.minStock}</span>
                </td>
                <td className="p-4">
                  <div className="text-xs font-semibold text-on-surface">{item.lot}</div>
                  <div className="text-xs text-on-surface-variant">Vence: {item.expiration}</div>
                </td>
                <td className="p-4 text-xs text-on-surface-variant">{item.location}</td>
                <td className="p-4 text-right font-bold text-on-surface">
                  {item.price.toFixed(2)} €
                </td>
                <td className="p-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() =>
                        onOpenNotice(
                          `Detalle de Stock: ${item.name}`,
                          `Lote ${item.lot} ubicado en ${item.location}. Precio unitario clínico: ${item.price} €. Trazabilidad validada por el Colegio Oficial Veterinario (RU-ADM-04).`
                        )
                      }
                      className="px-3 py-1.5 rounded-lg bg-surface-container text-primary font-semibold text-xs hover:bg-surface-container-high cursor-pointer"
                    >
                      Detalle
                    </button>
                    <RequirePermission permission="catalog.medicines.manage">
                      <button
                        onClick={() =>
                          onOpenNotice(
                            `Ajustar Stock: ${item.name}`,
                            `Modificar lote, stock físico o dosis mg/kg para ${item.name} en el catálogo de medicamentos (RU-ADM-04).`
                          )
                        }
                        className="px-2.5 py-1.5 rounded-lg bg-surface-container text-on-surface font-semibold text-xs hover:bg-surface-container-high cursor-pointer"
                        title="Ajustar existencias o dosis (RU-ADM-04)"
                      >
                        Ajustar Stock
                      </button>
                    </RequirePermission>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
