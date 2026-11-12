import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { FlashToast } from '../../Components/FlashToast';

export default function ForgotPassword() {
  const form = useForm({ login: '' });

  return (
    <>
      <Head title="Recuperar contraseña" />
      <main className="flex min-h-screen items-center justify-center bg-surface px-4 py-10">
        <section className="w-full max-w-md rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-8 shadow-xl">
          <h1 className="font-headline-lg text-headline-lg text-on-surface">Recuperar contraseña</h1>
          <p className="mt-2 text-sm text-on-surface-variant">Ingresa tu usuario o correo registrado para recibir un código.</p>
          <form onSubmit={(event) => { event.preventDefault(); form.post('/password/forgot'); }} className="mt-6 space-y-5">
            <label className="block text-sm font-semibold text-on-surface-variant">
              Usuario o correo
              <input value={form.data.login} onChange={(event) => form.setData('login', event.target.value)} className="mt-1.5 w-full rounded-lg bg-surface-container-low px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
            </label>
            <button disabled={form.processing} className="w-full rounded-lg bg-primary px-4 py-3 text-sm font-bold text-on-primary">Enviar código</button>
          </form>
          <Link href="/login" className="mt-6 block text-center text-sm font-semibold text-primary hover:underline">Volver al inicio de sesión</Link>
        </section>
      </main>
      <FlashToast />
    </>
  );
}
