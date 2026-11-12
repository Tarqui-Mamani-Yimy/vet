import React from 'react';
import { Head, useForm, usePage } from '@inertiajs/react';
import { PageProps } from '../../types';
import { FlashToast } from '../../Components/FlashToast';

interface ResetProps extends PageProps { login: string; }

export default function ResetPassword() {
  const { login } = usePage<ResetProps>().props;
  const form = useForm({ login: login ?? '', code: '', password: '', password_confirmation: '' });

  return (
    <>
      <Head title="Restablecer contraseña" />
      <main className="flex min-h-screen items-center justify-center bg-surface px-4 py-10">
        <section className="w-full max-w-md rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-8 shadow-xl">
          <h1 className="font-headline-lg text-headline-lg text-on-surface">Restablecer contraseña</h1>
          <p className="mt-2 text-sm text-on-surface-variant">El código es de un solo uso y vence a los 15 minutos.</p>
          <form onSubmit={(event) => { event.preventDefault(); form.post('/password/reset'); }} className="mt-6 space-y-4">
            <input type="hidden" value={form.data.login} />
            <label className="block text-sm font-semibold text-on-surface-variant">Código<input value={form.data.code} onChange={(event) => form.setData('code', event.target.value)} className="mt-1.5 w-full rounded-lg bg-surface-container-low px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />{form.errors.code && <span className="mt-1 block text-xs text-error">{form.errors.code}</span>}</label>
            <label className="block text-sm font-semibold text-on-surface-variant">Nueva contraseña<input type="password" value={form.data.password} onChange={(event) => form.setData('password', event.target.value)} className="mt-1.5 w-full rounded-lg bg-surface-container-low px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />{form.errors.password && <span className="mt-1 block text-xs text-error">{form.errors.password}</span>}</label>
            <label className="block text-sm font-semibold text-on-surface-variant">Confirmar contraseña<input type="password" value={form.data.password_confirmation} onChange={(event) => form.setData('password_confirmation', event.target.value)} className="mt-1.5 w-full rounded-lg bg-surface-container-low px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary" /></label>
            <button disabled={form.processing} className="w-full rounded-lg bg-primary px-4 py-3 text-sm font-bold text-on-primary">Actualizar contraseña</button>
          </form>
        </section>
      </main>
      <FlashToast />
    </>
  );
}
