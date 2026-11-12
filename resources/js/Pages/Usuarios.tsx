import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { SecurityLayout } from '../Components/SecurityLayout';
import { PageProps, UserRole } from '../types';

interface UserRecord {
  id: number;
  name: string;
  username: string;
  email: string;
  role: UserRole;
  role_label: string;
  is_active: boolean;
  must_change_password: boolean;
  created_at: string;
}

interface UsersProps extends PageProps {
  users: UserRecord[];
  roles: { value: UserRole; label: string }[];
}

const emptyUser = { name: '', username: '', email: '', role: 'veterinario' as UserRole, password: '' };
const inputClass = 'mt-1.5 w-full rounded-lg bg-surface-container-low px-3 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary';

export default function Usuarios({ users, roles }: UsersProps) {
  const [editing, setEditing] = useState<UserRecord | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [passwordUser, setPasswordUser] = useState<UserRecord | null>(null);
  const createForm = useForm(emptyUser);
  const editForm = useForm({ name: '', username: '', email: '', role: 'veterinario' as UserRole });
  const passwordForm = useForm({ password: '' });

  const startEdit = (user: UserRecord) => {
    setEditing(user);
    editForm.setData({ name: user.name, username: user.username, email: user.email, role: user.role });
  };

  return (
    <SecurityLayout currentView="usuarios">
      <Head title="Usuarios y roles" />
      <div className="flex w-full flex-col gap-space-lg">
        <div className="flex flex-col justify-between gap-space-md sm:flex-row sm:items-center">
          <div><p className="font-label-md text-label-md font-bold uppercase tracking-wider text-secondary">Seguridad y administración</p><h1 className="mt-1 font-display-lg text-display-lg text-on-surface">Usuarios y roles</h1><p className="mt-2 text-sm text-on-surface-variant">Gestiona las cuentas del personal de la clínica.</p></div>
          <button onClick={() => setShowCreate(true)} className="rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-on-primary">Crear usuario</button>
        </div>
        <div className="overflow-hidden rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest shadow-xs">
          <div className="overflow-x-auto"><table className="w-full text-left text-sm">
            <thead className="bg-surface-container-low text-xs font-semibold uppercase text-on-surface-variant"><tr><th className="p-4">Usuario</th><th className="p-4">Correo</th><th className="p-4">Rol</th><th className="p-4">Estado</th><th className="p-4 text-right">Acciones</th></tr></thead>
            <tbody className="divide-y divide-surface-container-high/30">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-surface-container-low/50">
                  <td className="p-4"><div className="font-bold text-on-surface">{user.name}</div><div className="text-xs text-on-surface-variant">@{user.username}</div></td>
                  <td className="p-4 text-on-surface-variant">{user.email}</td>
                  <td className="p-4"><span className="rounded-full bg-secondary-container px-2.5 py-1 text-xs font-bold text-on-secondary-container">{user.role_label}</span></td>
                  <td className="p-4"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${user.is_active ? 'bg-secondary-container text-on-secondary-container' : 'bg-error-container text-on-error-container'}`}>{user.is_active ? 'Activo' : 'Inactivo'}</span>{user.must_change_password && <span className="ml-2 rounded-full bg-tertiary-container px-2 py-1 text-xs font-bold text-on-tertiary-container">Cambio pendiente</span>}</td>
                  <td className="p-4"><div className="flex justify-end gap-2"><button onClick={() => startEdit(user)} className="rounded-lg bg-surface-container px-3 py-1.5 text-xs font-semibold text-primary">Editar</button><button onClick={() => { setPasswordUser(user); passwordForm.reset(); }} className="rounded-lg bg-surface-container px-3 py-1.5 text-xs font-semibold text-primary">Contraseña temporal</button><button onClick={() => window.confirm(`¿Desea ${user.is_active ? 'desactivar' : 'activar'} esta cuenta?`) && router.patch(`/usuarios/${user.id}/status`, { is_active: !user.is_active })} className="rounded-lg bg-surface-container px-3 py-1.5 text-xs font-semibold text-on-surface-variant">{user.is_active ? 'Desactivar' : 'Activar'}</button></div></td>
                </tr>
              ))}
            </tbody>
          </table></div>
        </div>
      </div>

      {showCreate && (
        <UserModal title="Crear usuario" submitLabel="Crear cuenta" roles={roles} form={createForm} onClose={() => setShowCreate(false)} onSubmit={() => createForm.post('/usuarios', { onSuccess: () => { setShowCreate(false); createForm.reset(); } })} />
      )}
      {editing && (
        <UserModal title="Editar usuario" submitLabel="Guardar cambios" roles={roles} form={editForm} onClose={() => setEditing(null)} onSubmit={() => editForm.put(`/usuarios/${editing.id}`, { onSuccess: () => setEditing(null) })} />
      )}
      {passwordUser && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={(event) => { event.preventDefault(); passwordForm.put(`/usuarios/${passwordUser.id}/password`, { onSuccess: () => { setPasswordUser(null); passwordForm.reset(); } }); }} className="w-full max-w-md rounded-2xl bg-surface-container-lowest p-6 shadow-2xl">
            <h2 className="font-headline-md text-headline-md text-on-surface">Asignar contraseña temporal</h2><p className="mt-2 text-sm text-on-surface-variant">{passwordUser.name} deberá cambiarla en su siguiente inicio de sesión.</p>
            <label className="mt-5 block text-sm font-semibold text-on-surface-variant">Contraseña temporal<input autoFocus type="password" value={passwordForm.data.password} onChange={(event) => passwordForm.setData('password', event.target.value)} className={inputClass} />{passwordForm.errors.password && <span className="mt-1 block text-xs text-error">{passwordForm.errors.password}</span>}</label>
            <div className="mt-6 flex justify-end gap-2"><button type="button" onClick={() => setPasswordUser(null)} className="rounded-lg px-4 py-2 text-sm font-semibold text-on-surface-variant">Cancelar</button><button className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-on-primary">Asignar</button></div>
          </form>
        </div>
      )}
    </SecurityLayout>
  );
}

function UserModal({ title, submitLabel, roles, form, onClose, onSubmit }: { title: string; submitLabel: string; roles: { value: UserRole; label: string }[]; form: ReturnType<typeof useForm<any>>; onClose: () => void; onSubmit: () => void }) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
      <form onSubmit={(event) => { event.preventDefault(); onSubmit(); }} className="w-full max-w-2xl rounded-2xl bg-surface-container-lowest p-6 shadow-2xl">
        <h2 className="font-headline-md text-headline-md text-on-surface">{title}</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold text-on-surface-variant">Nombre<input value={form.data.name} onChange={(event) => form.setData('name', event.target.value)} className={inputClass} /></label>
          <label className="text-sm font-semibold text-on-surface-variant">Usuario<input value={form.data.username} onChange={(event) => form.setData('username', event.target.value)} className={inputClass} /></label>
          <label className="text-sm font-semibold text-on-surface-variant">Correo<input type="email" value={form.data.email} onChange={(event) => form.setData('email', event.target.value)} className={inputClass} /></label>
          <label className="text-sm font-semibold text-on-surface-variant">Rol<select value={form.data.role} onChange={(event) => form.setData('role', event.target.value as UserRole)} className={inputClass}>{roles.map((role) => <option key={role.value} value={role.value}>{role.label}</option>)}</select></label>
          {'password' in form.data && <label className="text-sm font-semibold text-on-surface-variant sm:col-span-2">Contraseña inicial<input type="password" value={form.data.password} onChange={(event) => form.setData('password', event.target.value)} className={inputClass} /></label>}
        </div>
        <div className="mt-6 flex justify-end gap-2"><button type="button" onClick={onClose} className="rounded-lg px-4 py-2 text-sm font-semibold text-on-surface-variant">Cancelar</button><button disabled={form.processing} className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-on-primary">{submitLabel}</button></div>
      </form>
    </div>
  );
}
