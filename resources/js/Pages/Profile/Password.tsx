import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import { SecurityLayout } from '../../Components/SecurityLayout';

export default function Password() {
  const form = useForm({ current_password: '', password: '', password_confirmation: '' });

  return (
    <SecurityLayout currentView="profile/password">
      <Head title="Cambiar contraseña" />
      <div className="mx-auto max-w-2xl">
        <div className="mb-6"><h1 className="font-display-lg text-display-lg text-on-surface">Cambiar contraseña</h1><p className="mt-2 text-sm text-on-surface-variant">Usa al menos 8 caracteres con letras y números.</p></div>
        <form onSubmit={(event) => { event.preventDefault(); form.put('/profile/password'); }} className="space-y-5 rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-6 shadow-xs">
          <label className="block text-sm font-semibold text-on-surface-variant">Contraseña actual<input type="password" value={form.data.current_password} onChange={(event) => form.setData('current_password', event.target.value)} className="mt-1.5 w-full rounded-lg bg-surface-container-low px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary" /></label>
          <label className="block text-sm font-semibold text-on-surface-variant">Nueva contraseña<input type="password" value={form.data.password} onChange={(event) => form.setData('password', event.target.value)} className="mt-1.5 w-full rounded-lg bg-surface-container-low px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary" /></label>
          <label className="block text-sm font-semibold text-on-surface-variant">Confirmar contraseña<input type="password" value={form.data.password_confirmation} onChange={(event) => form.setData('password_confirmation', event.target.value)} className="mt-1.5 w-full rounded-lg bg-surface-container-low px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary" /></label>
          <button disabled={form.processing} className="rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-on-primary">Guardar contraseña</button>
        </form>
      </div>
    </SecurityLayout>
  );
}
