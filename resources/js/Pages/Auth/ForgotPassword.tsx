import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { FlashToast } from '../../Components/FlashToast';

export default function ForgotPassword() {
  const form = useForm({ login: '' });

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    form.post('/password/forgot', { preserveScroll: true });
  };

  return (
    <>
      <Head title="Recuperar contraseña" />
      <main className="flex min-h-screen items-center justify-center bg-surface px-5 py-10 text-on-surface selection:bg-primary-fixed selection:text-on-primary-fixed">
        <section className="w-full max-w-[440px]">
          <h1 className="text-[2rem] font-extrabold leading-tight tracking-[-0.02em]">Recuperar contraseña</h1>
          <p className="mt-2 text-[15px] leading-relaxed text-on-surface-variant">
            Escribe tu usuario o el correo registrado. Te enviaremos un enlace para crear una contraseña nueva; vence en 15 minutos y sirve una sola vez.
          </p>
          <form onSubmit={submit} noValidate className="mt-6 grid gap-5">
            <div className="grid gap-2">
              <label htmlFor="forgot-login" className="text-sm font-semibold text-on-surface-variant">Usuario o correo</label>
              <input
                id="forgot-login"
                name="login"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                autoFocus
                value={form.data.login}
                onChange={(event) => form.setData('login', event.target.value)}
                aria-describedby={form.errors.login ? 'forgot-error' : undefined}
                className="h-[52px] rounded-xl border-[1.5px] border-outline-variant bg-surface-container-lowest px-4 text-base font-medium text-on-surface caret-primary focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15"
              />
            </div>
            {form.errors.login && (
              <p id="forgot-error" role="alert" className="rounded-xl bg-error-container px-4 py-3 text-sm font-medium text-on-error-container">{form.errors.login}</p>
            )}
            <button
              type="submit"
              disabled={form.processing}
              className="h-[52px] rounded-xl bg-primary text-base font-bold text-on-primary transition-colors hover:bg-primary-container focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30 disabled:cursor-wait disabled:opacity-70"
            >
              {form.processing ? 'Enviando…' : 'Enviar enlace'}
            </button>
          </form>
          <Link href="/login" className="mt-6 inline-block text-sm font-bold text-primary underline-offset-4 hover:underline">Volver al inicio de sesión</Link>
        </section>
      </main>
      <FlashToast />
    </>
  );
}
