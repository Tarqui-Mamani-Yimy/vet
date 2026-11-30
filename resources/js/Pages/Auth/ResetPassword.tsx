import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { FlashToast } from '../../Components/FlashToast';

interface ResetPasswordProps {
  valid: boolean;
  recovery: number | null;
  token: string | null;
}

const inputClass = 'h-[52px] rounded-xl border-[1.5px] border-outline-variant bg-surface-container-lowest px-4 text-base font-medium text-on-surface caret-primary focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15';

export default function ResetPassword({ valid, recovery, token }: ResetPasswordProps) {
  const form = useForm({ recovery: recovery ?? 0, token: token ?? '', password: '', password_confirmation: '' });

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    form.post('/password/reset', { onFinish: () => form.reset('password', 'password_confirmation') });
  };

  return (
    <>
      <Head title="Restablecer contraseña" />
      <main className="flex min-h-screen items-center justify-center bg-surface px-5 py-10 text-on-surface selection:bg-primary-fixed selection:text-on-primary-fixed">
        <section className="w-full max-w-[440px]">
          {valid ? (
            <>
              <h1 className="text-[2rem] font-extrabold leading-tight tracking-[-0.02em]">Nueva contraseña</h1>
              <p className="mt-2 text-[15px] leading-relaxed text-on-surface-variant">Debe tener al menos 8 caracteres, con letras y números.</p>
              <form onSubmit={submit} noValidate className="mt-6 grid gap-5">
                <div className="grid gap-2">
                  <label htmlFor="reset-password" className="text-sm font-semibold text-on-surface-variant">Nueva contraseña</label>
                  <input
                    id="reset-password"
                    type="password"
                    autoComplete="new-password"
                    autoFocus
                    value={form.data.password}
                    onChange={(event) => form.setData('password', event.target.value)}
                    aria-describedby={form.errors.password ? 'reset-password-error' : undefined}
                    className={inputClass}
                  />
                  {form.errors.password && <span id="reset-password-error" className="text-sm font-medium text-error">{form.errors.password}</span>}
                </div>
                <div className="grid gap-2">
                  <label htmlFor="reset-password-confirmation" className="text-sm font-semibold text-on-surface-variant">Confirmar contraseña</label>
                  <input
                    id="reset-password-confirmation"
                    type="password"
                    autoComplete="new-password"
                    value={form.data.password_confirmation}
                    onChange={(event) => form.setData('password_confirmation', event.target.value)}
                    className={inputClass}
                  />
                </div>
                {form.errors.token && (
                  <p role="alert" className="rounded-xl bg-error-container px-4 py-3 text-sm font-medium text-on-error-container">
                    {form.errors.token}{' '}
                    <Link href="/password/forgot" className="font-bold underline underline-offset-4">Pedir otro enlace</Link>
                  </p>
                )}
                <button
                  type="submit"
                  disabled={form.processing}
                  className="h-[52px] rounded-xl bg-primary text-base font-bold text-on-primary transition-colors hover:bg-primary-container focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30 disabled:cursor-wait disabled:opacity-70"
                >
                  {form.processing ? 'Guardando…' : 'Guardar contraseña'}
                </button>
              </form>
            </>
          ) : (
            <>
              <h1 className="text-[2rem] font-extrabold leading-tight tracking-[-0.02em]">Enlace no válido</h1>
              <p className="mt-2 text-[15px] leading-relaxed text-on-surface-variant">
                Este enlace ya se usó, venció o no es correcto. Los enlaces de recuperación duran 15 minutos y sirven una sola vez.
              </p>
              <Link
                href="/password/forgot"
                className="mt-6 flex h-[52px] items-center justify-center rounded-xl bg-primary text-base font-bold text-on-primary transition-colors hover:bg-primary-container focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30"
              >
                Pedir un enlace nuevo
              </Link>
            </>
          )}
          <Link href="/login" className="mt-6 inline-block text-sm font-bold text-primary underline-offset-4 hover:underline">Volver al inicio de sesión</Link>
        </section>
      </main>
      <FlashToast />
    </>
  );
}
