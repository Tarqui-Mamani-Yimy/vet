import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { FlashToast } from '../../Components/FlashToast';

export default function Login() {
  const form = useForm({ username: '', password: '', remember: false });

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    form.post('/login');
  };

  return (
    <>
      <Head title="Acceso al Sistema" />
      <main className="flex min-h-screen items-center justify-center bg-surface px-4 py-10">
        <section className="w-full max-w-md rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-8 shadow-xl">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-on-primary">
              <span className="material-symbols-outlined text-3xl">pets</span>
            </div>
            <h1 className="font-display-lg text-display-lg text-on-surface">VetCare OS</h1>
            <p className="mt-2 text-sm text-on-surface-variant">Ingresa a la Central Clínica</p>
          </div>
          <form onSubmit={submit} className="space-y-5">
            <label className="block text-sm font-semibold text-on-surface-variant">
              Usuario
              <input
                autoComplete="username"
                value={form.data.username}
                onChange={(event) => form.setData('username', event.target.value)}
                className="mt-1.5 w-full rounded-lg bg-surface-container-low px-3 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
              />
              {form.errors.username && <span className="mt-1 block text-xs text-error">{form.errors.username}</span>}
            </label>
            <label className="block text-sm font-semibold text-on-surface-variant">
              Contraseña
              <input
                type="password"
                autoComplete="current-password"
                value={form.data.password}
                onChange={(event) => form.setData('password', event.target.value)}
                className="mt-1.5 w-full rounded-lg bg-surface-container-low px-3 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </label>
            <label className="flex items-center gap-2 text-sm text-on-surface-variant">
              <input type="checkbox" checked={form.data.remember} onChange={(event) => form.setData('remember', event.target.checked)} />
              Recordarme
            </label>
            <button disabled={form.processing} className="w-full rounded-lg bg-primary px-4 py-3 text-sm font-bold text-on-primary transition hover:bg-primary-container disabled:opacity-60">
              {form.processing ? 'Ingresando...' : 'Iniciar sesión'}
            </button>
          </form>
          <Link href="/password/forgot" className="mt-6 block text-center text-sm font-semibold text-primary hover:underline">
            ¿Olvidó su contraseña?
          </Link>
        </section>
      </main>
      <FlashToast />
    </>
  );
}
