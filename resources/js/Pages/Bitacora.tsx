import React from 'react';
import { Head, router } from '@inertiajs/react';
import { SecurityLayout } from '../Components/SecurityLayout';
import { PageProps, UserRole } from '../types';
import { parseDate } from '../utils/formatters';

interface AuditLog {
  id: number;
  created_at: string;
  user: { id: number; name: string; username: string } | null;
  role: UserRole;
  module: string;
  action: string;
  action_label: string;
  description: string;
  old_values: Record<string, unknown> | null;
  new_values: Record<string, unknown> | null;
  ip_address: string | null;
}

interface Paginator<T> {
  data: T[];
  links: { url: string | null; label: string; active: boolean }[];
  current_page: number;
  last_page: number;
  total: number;
}

interface BitacoraProps extends PageProps {
  logs: Paginator<AuditLog>;
  filters: { user_id: string | number | null; module: string; action: string; from: string; to: string; failed_only: boolean };
  users: { id: number; name: string }[];
  modules: string[];
  actions: { value: string; label: string }[];
}

const inputClass = 'mt-1.5 w-full rounded-lg bg-surface-container-low px-3 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary';
const roleLabels: Record<UserRole, string> = {
  administrador: 'Administrador',
  veterinario: 'Médico Veterinario',
  recepcionista: 'Recepcionista',
};

function values(value: Record<string, unknown> | null) {
  return value ? JSON.stringify(value, null, 2) : '—';
}

export default function Bitacora({ logs, filters, users, modules, actions }: BitacoraProps) {
  const applyFilters = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    router.get('/bitacora', Object.fromEntries(data.entries()), { preserveState: true, preserveScroll: true });
  };

  return (
    <SecurityLayout currentView="bitacora">
      <Head title="Bitácora de auditoría" />
      <div className="flex w-full flex-col gap-space-lg">
        <div><p className="font-label-md text-label-md font-bold uppercase tracking-wider text-secondary">Seguridad y trazabilidad</p><h1 className="mt-1 font-display-lg text-display-lg text-on-surface">Bitácora de auditoría</h1><p className="mt-2 text-sm text-on-surface-variant">Registro de solo lectura de las operaciones realizadas por el personal.</p></div>
        <form onSubmit={applyFilters} className="grid gap-4 rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-5 shadow-xs sm:grid-cols-2 lg:grid-cols-3">
          <label className="text-sm font-semibold text-on-surface-variant">Usuario<select name="user_id" defaultValue={String(filters.user_id ?? '')} className={inputClass}><option value="">Todos</option>{users.map((user) => <option key={user.id} value={user.id}>{user.name}</option>)}</select></label>
          <label className="text-sm font-semibold text-on-surface-variant">Módulo<select name="module" defaultValue={filters.module} className={inputClass}><option value="">Todos</option>{modules.map((module) => <option key={module}>{module}</option>)}</select></label>
          <label className="text-sm font-semibold text-on-surface-variant">Acción<select name="action" defaultValue={filters.action ?? ''} className={inputClass}><option value="">Todas</option>{actions.map((action) => <option key={action.value} value={action.value}>{action.label}</option>)}</select></label>
          <label className="text-sm font-semibold text-on-surface-variant">Desde<input type="date" name="from" defaultValue={filters.from} className={inputClass} /></label>
          <label className="text-sm font-semibold text-on-surface-variant">Hasta<input type="date" name="to" defaultValue={filters.to} className={inputClass} /></label>
          <label className="flex items-end gap-2 pb-2 text-sm font-semibold text-on-surface-variant"><input type="checkbox" name="failed_only" value="1" defaultChecked={filters.failed_only} /> Solo accesos fallidos</label>
          <div className="sm:col-span-2 lg:col-span-3"><button className="rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-on-primary">Aplicar filtros</button></div>
        </form>
        <div className="overflow-hidden rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest shadow-xs">
          <div className="overflow-x-auto"><table className="w-full min-w-[1100px] text-left text-sm">
            <thead className="bg-surface-container-low text-xs font-semibold uppercase text-on-surface-variant"><tr><th className="p-4">Fecha y hora</th><th className="p-4">Usuario</th><th className="p-4">Rol</th><th className="p-4">Módulo</th><th className="p-4">Acción</th><th className="p-4">Descripción</th><th className="p-4">Valores anteriores</th><th className="p-4">Valores nuevos</th></tr></thead>
            <tbody className="divide-y divide-surface-container-high/30">{logs.data.map((log) => <tr key={log.id} className="align-top hover:bg-surface-container-low/50"><td className="whitespace-nowrap p-4 text-xs text-on-surface-variant">{parseDate(log.created_at).toLocaleString('es-ES')}</td><td className="p-4 font-semibold text-on-surface">{log.user?.name ?? 'Sistema'}{log.user && <div className="text-xs font-normal text-on-surface-variant">@{log.user.username}</div>}</td><td className="p-4 text-xs">{roleLabels[log.role]}</td><td className="p-4"><span className="rounded-full bg-surface-container px-2.5 py-1 text-xs font-medium">{log.module}</span></td><td className="p-4 font-semibold" title={log.action}>{log.action_label}</td><td className="max-w-xs p-4 text-xs text-on-surface-variant">{log.description}</td><td className="max-w-xs whitespace-pre-wrap p-4 font-mono text-[11px] text-on-surface-variant">{values(log.old_values)}</td><td className="max-w-xs whitespace-pre-wrap p-4 font-mono text-[11px] text-on-surface-variant">{values(log.new_values)}</td></tr>)}{logs.data.length === 0 && <tr><td colSpan={8} className="p-10 text-center text-sm text-on-surface-variant">No se registraron eventos con los criterios especificados</td></tr>}</tbody>
          </table></div>
          {logs.data.length > 0 && <div className="flex flex-wrap items-center justify-between gap-3 border-t border-surface-container-high/60 p-4 text-sm text-on-surface-variant"><span>{logs.total} registros</span><div className="flex gap-1">{logs.links.map((link, index) => link.url ? <button key={index} onClick={() => router.get(link.url!, {}, { preserveState: true, preserveScroll: true })} className={`rounded-lg px-3 py-1.5 ${link.active ? 'bg-primary text-on-primary' : 'bg-surface-container hover:bg-surface-container-high'}`} dangerouslySetInnerHTML={{ __html: link.label }} /> : <span key={index} className="px-3 py-1.5 opacity-50" dangerouslySetInnerHTML={{ __html: link.label }} />)}</div></div>}
        </div>
      </div>
    </SecurityLayout>
  );
}
