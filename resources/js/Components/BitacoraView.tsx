import React, { useMemo, useState } from 'react';
import { AUDIT_LOG } from '../data/adminData';

interface BitacoraViewProps {
  onOpenNotice: (title: string, desc: string) => void;
}

export const BitacoraView: React.FC<BitacoraViewProps> = () => {
  const [user, setUser] = useState('Todos');
  const [module, setModule] = useState('Todos');

  const users = [...new Set(AUDIT_LOG.map((entry) => entry.user))];
  const modules = [...new Set(AUDIT_LOG.map((entry) => entry.module))];
  const entries = useMemo(() => AUDIT_LOG.filter((entry) => (user === 'Todos' || entry.user === user) && (module === 'Todos' || entry.module === module)), [user, module]);

  return (
    <div className="flex w-full flex-col pb-space-2xl">
      <div className="mb-space-lg">
        <div className="mb-space-2xs flex items-center gap-space-xs text-secondary"><span className="material-symbols-outlined text-[18px]">history</span><span className="font-label-md text-label-md font-bold uppercase tracking-wider">Seguridad y trazabilidad</span></div>
        <h1 className="font-display-lg text-display-lg text-on-surface">Bitácora de auditoría</h1>
        <p className="font-body-md text-body-md text-on-surface-variant">Historial de operaciones importantes realizadas por el personal</p>
      </div>

      <div className="mb-space-md flex flex-col gap-space-sm rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-space-md shadow-xs sm:flex-row sm:items-end">
        <label className="flex-1 space-y-1 text-xs font-semibold text-on-surface-variant">Usuario<select value={user} onChange={(event) => setUser(event.target.value)} className="block w-full rounded-lg border-0 bg-surface-container-low px-3 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"><option>Todos</option>{users.map((name) => <option key={name}>{name}</option>)}</select></label>
        <label className="flex-1 space-y-1 text-xs font-semibold text-on-surface-variant">Módulo<select value={module} onChange={(event) => setModule(event.target.value)} className="block w-full rounded-lg border-0 bg-surface-container-low px-3 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"><option>Todos</option>{modules.map((name) => <option key={name}>{name}</option>)}</select></label>
        <div className="flex items-center gap-2 rounded-lg bg-secondary-container px-3 py-2.5 text-xs font-semibold text-on-secondary-container"><span className="material-symbols-outlined text-[18px]">verified_user</span>{entries.length} registros</div>
      </div>

      <div className="mb-space-md flex items-start gap-3 rounded-xl border border-primary/20 bg-primary-fixed p-4 text-on-surface">
        <span className="material-symbols-outlined text-primary">lock</span>
        <div><p className="text-sm font-bold">Registro de solo lectura</p><p className="mt-1 text-xs text-on-surface-variant">Las entradas de auditoría no se pueden editar ni eliminar. Se conserva quién realizó cada acción, cuándo ocurrió y en qué módulo.</p></div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest shadow-xs">
        <div className="overflow-x-auto"><table className="w-full text-left text-sm">
          <thead className="bg-surface-container-low text-xs font-semibold uppercase text-on-surface-variant"><tr><th className="p-4">Usuario</th><th className="p-4">Fecha</th><th className="p-4">Hora</th><th className="p-4">Módulo</th><th className="p-4">Acción realizada</th></tr></thead>
          <tbody className="divide-y divide-surface-container-high/30">{entries.map((entry) => <tr key={entry.id} className="hover:bg-surface-container-low/50"><td className="p-4 font-semibold text-on-surface">{entry.user}</td><td className="p-4 text-xs text-on-surface-variant">{entry.date}</td><td className="p-4 font-mono text-xs text-on-surface-variant">{entry.time}</td><td className="p-4"><span className="rounded-full bg-surface-container px-2.5 py-1 text-xs font-medium text-on-surface">{entry.module}</span></td><td className="p-4 text-on-surface-variant">{entry.action}</td></tr>)}
            {entries.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-sm text-on-surface-variant">No hay registros para los filtros seleccionados.</td></tr>}
          </tbody>
        </table></div>
      </div>
    </div>
  );
};
