import React, { useState } from 'react';
import { PERMISSIONS, Role, ROLES } from '../auth/permissions';
import { RequirePermission } from '../auth/RequirePermission';
import { useRole } from '../auth/RoleContext';
import { StaffAccount, STAFF_ACCOUNTS } from '../data/adminData';

interface UsuariosViewProps {
  onOpenNotice: (title: string, desc: string) => void;
}

export const UsuariosView: React.FC<UsuariosViewProps> = ({ onOpenNotice }) => {
  const { can } = useRole();
  const [accounts, setAccounts] = useState(STAFF_ACCOUNTS);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', ci: '', role: 'veterinario' as Role });

  const updateRole = (id: number, role: Role) => {
    if (!can('users.manage')) {
      return;
    }
    setAccounts((current) => current.map((account) => account.id === id ? { ...account, role } : account));
    const account = accounts.find((item) => item.id === id);
    onOpenNotice('Rol actualizado', `${account?.name ?? 'La cuenta'} ahora tiene el rol ${ROLES[role].label}.`);
  };

  const toggleStatus = (account: StaffAccount) => {
    if (!can('users.manage')) {
      return;
    }
    setAccounts((current) => current.map((item) => item.id === account.id ? { ...item, active: !item.active } : item));
    onOpenNotice('Estado actualizado', `${account.name} quedó ${account.active ? 'inactivo' : 'activo'}.`);
  };

  const createAccount = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!can('users.manage')) {
      return;
    }
    const newAccount: StaffAccount = { id: Date.now(), ...form, active: true };
    setAccounts((current) => [...current, newAccount]);
    setForm({ name: '', email: '', ci: '', role: 'veterinario' });
    setShowForm(false);
    onOpenNotice('Cuenta creada', `La cuenta de ${newAccount.name} se agregó como ${ROLES[newAccount.role].label}.`);
  };

  const inputClass = 'w-full rounded-lg bg-surface-container-low px-3 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary';

  return (
    <div className="flex w-full flex-col pb-space-2xl">
      <div className="mb-space-lg flex flex-col justify-between gap-space-md sm:flex-row sm:items-center">
        <div>
          <div className="mb-space-2xs flex items-center gap-space-xs text-secondary">
            <span className="material-symbols-outlined text-[18px]">manage_accounts</span>
            <span className="font-label-md text-label-md font-bold uppercase tracking-wider">Administración de personal</span>
          </div>
          <h1 className="font-display-lg text-display-lg text-on-surface">Usuarios y roles</h1>
          <p className="font-body-md text-body-md text-on-surface-variant">Cuentas individuales y permisos para el equipo de la clínica</p>
        </div>
        <RequirePermission permission="users.manage">
          <button onClick={() => setShowForm((visible) => !visible)} className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary-container">
            <span className="material-symbols-outlined text-[18px]">person_add</span>
            {showForm ? 'Cerrar formulario' : 'Crear usuario'}
          </button>
        </RequirePermission>
      </div>

      <div className="mb-space-lg grid grid-cols-1 gap-space-md sm:grid-cols-3">
        {(Object.entries(ROLES) as [Role, (typeof ROLES)[Role]][]).map(([role, definition]) => {
          const permissionCount = PERMISSIONS.filter((permission) => permission.roles.includes(role)).length;
          const userCount = accounts.filter((account) => account.role === role).length;
          return (
            <div key={role} className="flex items-center justify-between rounded-xl border border-surface-container-high/60 bg-surface-container-lowest p-space-md shadow-xs">
              <div>
                <p className="text-xs font-semibold uppercase text-outline">{definition.label}</p>
                <p className="mt-1 text-2xl font-bold text-on-surface">{userCount} <span className="text-sm font-medium text-on-surface-variant">cuentas</span></p>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-fixed text-primary">
                <span className="material-symbols-outlined">{definition.icon}</span>
              </div>
              <span className="sr-only">{permissionCount} permisos asignados</span>
              <span className="rounded-full bg-secondary-container px-2.5 py-1 text-xs font-bold text-on-secondary-container">{permissionCount} permisos</span>
            </div>
          );
        })}
      </div>

      {showForm && (
        <form onSubmit={createAccount} className="mb-space-lg rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-space-md shadow-xs">
          <div className="mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined text-primary">person_add</span>
            <h2 className="font-headline-md text-headline-md text-on-surface">Nueva cuenta del personal</h2>
          </div>
          <div className="grid grid-cols-1 gap-space-sm sm:grid-cols-2 lg:grid-cols-4">
            <label className="space-y-1 text-xs font-semibold text-on-surface-variant">Nombre completo<input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className={inputClass} placeholder="Nombre y apellido" /></label>
            <label className="space-y-1 text-xs font-semibold text-on-surface-variant">Correo electrónico<input required type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className={inputClass} placeholder="persona@vetcare.bo" /></label>
            <label className="space-y-1 text-xs font-semibold text-on-surface-variant">CI<input required value={form.ci} onChange={(event) => setForm({ ...form, ci: event.target.value })} className={inputClass} placeholder="1234567 LP" /></label>
            <label className="space-y-1 text-xs font-semibold text-on-surface-variant">Rol<select value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value as Role })} className={inputClass}>{Object.entries(ROLES).map(([role, definition]) => <option key={role} value={role}>{definition.label}</option>)}</select></label>
          </div>
          <div className="mt-4 flex justify-end">
            <RequirePermission permission="users.manage">
              <button type="submit" className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-on-primary hover:bg-primary-container">Guardar cuenta</button>
            </RequirePermission>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest shadow-xs">
        <div className="border-b border-surface-container-high/60 px-space-md py-4">
          <h2 className="font-headline-md text-headline-md text-on-surface">Cuentas del personal</h2>
          <p className="mt-1 text-xs text-on-surface-variant">Cada trabajador utiliza su propia cuenta de acceso.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface-container-low text-xs font-semibold uppercase text-on-surface-variant"><tr><th className="p-4">Personal</th><th className="p-4">CI</th><th className="p-4">Rol</th><th className="p-4">Estado</th><th className="p-4 text-right">Acciones</th></tr></thead>
            <tbody className="divide-y divide-surface-container-high/30">
              {accounts.map((account) => (
                <tr key={account.id} className="hover:bg-surface-container-low/50">
                  <td className="p-4"><div className="font-bold text-on-surface">{account.name}</div><div className="text-xs text-on-surface-variant">{account.email}</div></td>
                  <td className="p-4 text-xs text-on-surface-variant">{account.ci}</td>
                  <td className="p-4"><RequirePermission permission="users.manage"><select aria-label={`Rol de ${account.name}`} value={account.role} onChange={(event) => updateRole(account.id, event.target.value as Role)} className="rounded-lg border-0 bg-surface-container-low px-2.5 py-2 text-xs font-semibold text-on-surface focus:outline-none focus:ring-2 focus:ring-primary">{Object.entries(ROLES).map(([role, definition]) => <option key={role} value={role}>{definition.label}</option>)}</select></RequirePermission></td>
                  <td className="p-4"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${account.active ? 'bg-secondary-container text-on-secondary-container' : 'bg-error-container text-on-error-container'}`}>{account.active ? 'Activo' : 'Inactivo'}</span></td>
                  <td className="p-4 text-right"><RequirePermission permission="users.manage"><button onClick={() => toggleStatus(account)} className="rounded-lg bg-surface-container px-3 py-1.5 text-xs font-semibold text-primary hover:bg-surface-container-high">{account.active ? 'Desactivar' : 'Activar'}</button></RequirePermission></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
