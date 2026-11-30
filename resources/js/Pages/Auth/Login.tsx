import React, { useMemo, useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { FlashToast } from '../../Components/FlashToast';

interface LoginProps {
  clinicName: string;
}

const ROLES = ['Administración', 'Veterinaria', 'Recepción'];

function useToday(): { weekday: string; day: string; full: string; isoDate: string } {
  return useMemo(() => {
    const now = new Date();
    const parts = new Intl.DateTimeFormat('es-BO', { weekday: 'long', day: 'numeric', month: 'long' }).formatToParts(now);
    const pick = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? '';
    const weekday = pick('weekday');
    const capitalizedWeekday = weekday.charAt(0).toUpperCase() + weekday.slice(1);
    const day = `${pick('day')} de ${pick('month')}`;

    const pad = (value: number) => String(value).padStart(2, '0');
    const isoDate = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

    return { weekday: capitalizedWeekday, day, full: `${capitalizedWeekday} ${day}`, isoDate };
  }, []);
}

export default function Login({ clinicName }: LoginProps) {
  const form = useForm({ username: '', password: '', remember: false });
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const today = useToday();
  const refusal = form.errors.username ?? form.errors.password;

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    form.post('/login', { onFinish: () => form.reset('password') });
  };

  const updateField = (field: 'username' | 'password', value: string) => {
    form.setData(field, value);
    if (refusal) {
      form.clearErrors();
    }
  };

  const trackCapsLock = (event: React.KeyboardEvent<HTMLInputElement>) => {
    setCapsLockOn(event.getModifierState('CapsLock'));
  };

  return (
    <>
      <Head title="Acceso al Sistema" />
      <div className="grid min-h-screen grid-rows-[auto_1fr] bg-surface text-on-surface selection:bg-primary-fixed selection:text-on-primary-fixed lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:grid-rows-none">
        <aside className="flex flex-col gap-6 bg-primary px-5 py-6 text-on-primary sm:px-10 lg:justify-between lg:px-14 lg:py-14">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-on-primary-container text-on-primary-fixed">
                <span className="material-symbols-outlined text-[26px]" aria-hidden="true">pets</span>
              </span>
              <div>
                <p className="text-xl font-extrabold leading-tight tracking-tight">VetCare OS</p>
                <p className="text-sm font-medium text-on-tertiary-container">{clinicName}</p>
              </div>
            </div>
            <p className="text-sm font-semibold text-on-primary-container sm:text-right lg:hidden">{today.full}</p>
          </div>

          <div className="hidden lg:block">
            <p className="text-[clamp(2.5rem,3.9vw,3.5rem)] font-extrabold leading-[1.02] tracking-[-0.03em]">
              <time dateTime={today.isoDate}>
                {today.weekday}
                <br />
                {today.day}
              </time>
            </p>
            <p className="mt-5 max-w-sm text-lg leading-relaxed text-on-tertiary-container">
              Historia clínica, agenda, cola de atención y caja en un solo sistema.
            </p>
          </div>

          <p className="hidden text-sm font-semibold text-on-tertiary-container lg:block">
            <span className="sr-only">Roles del personal: </span>
            {ROLES.join(' · ')}
          </p>
        </aside>

        <main className="flex items-start justify-center px-5 py-10 sm:px-10 lg:items-center lg:py-14">
          <form onSubmit={submit} noValidate className="grid w-full max-w-[440px] gap-5">
            <div className="mb-1">
              <h1 className="text-[2rem] font-extrabold leading-tight tracking-[-0.02em]">Iniciar sesión</h1>
              <p className="mt-2 text-[15px] text-on-surface-variant">Usa tu usuario o el correo registrado.</p>
            </div>

            <div className="grid gap-2">
              <label htmlFor="login-username" className="text-sm font-semibold text-on-surface-variant">Usuario o correo</label>
              <input
                id="login-username"
                name="username"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                autoFocus
                required
                value={form.data.username}
                onChange={(event) => updateField('username', event.target.value)}
                onKeyUp={trackCapsLock}
                aria-describedby={refusal ? 'login-refusal' : undefined}
                className="h-[52px] rounded-xl border-[1.5px] border-outline-variant bg-surface-container-lowest px-4 text-base font-medium text-on-surface caret-primary transition-[border-color,box-shadow] duration-150 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15"
              />
            </div>

            <div className="grid gap-2">
              <label htmlFor="login-password" className="text-sm font-semibold text-on-surface-variant">Contraseña</label>
              <div className="relative">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={form.data.password}
                  onChange={(event) => updateField('password', event.target.value)}
                  onKeyUp={trackCapsLock}
                  onKeyDown={trackCapsLock}
                  aria-describedby={[refusal ? 'login-refusal' : '', capsLockOn ? 'login-capslock' : ''].filter(Boolean).join(' ') || undefined}
                  className="h-[52px] w-full rounded-xl border-[1.5px] border-outline-variant bg-surface-container-lowest pl-4 pr-12 text-base font-medium text-on-surface caret-primary transition-[border-color,box-shadow] duration-150 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  aria-pressed={showPassword}
                  className="absolute right-1.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <span className="material-symbols-outlined text-[22px]" aria-hidden="true">{showPassword ? 'visibility_off' : 'visibility'}</span>
                </button>
              </div>
              {capsLockOn && (
                <span id="login-capslock" className="flex items-center gap-1.5 text-[13px] font-semibold text-on-surface-variant">
                  <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">keyboard_capslock</span>
                  Bloq Mayús está activado.
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
              <label className="flex cursor-pointer items-center gap-2.5 text-on-surface-variant">
                <input
                  type="checkbox"
                  checked={form.data.remember}
                  onChange={(event) => form.setData('remember', event.target.checked)}
                  className="h-[18px] w-[18px] accent-primary"
                />
                Recordarme en este equipo
              </label>
              <Link href="/password/forgot" className="font-bold text-primary underline-offset-4 hover:underline focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                ¿Olvidaste tu contraseña?
              </Link>
            </div>

            {refusal && (
              <p id="login-refusal" role="alert" className="flex items-start gap-2.5 rounded-xl bg-error-container px-4 py-3 text-sm font-medium leading-snug text-on-error-container">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">error</span>
                <span>{refusal}</span>
              </p>
            )}

            <button
              type="submit"
              disabled={form.processing}
              className="flex h-[52px] items-center justify-center gap-2 rounded-xl bg-primary text-base font-bold text-on-primary shadow-[0_6px_16px_-6px_rgba(0,92,85,0.55)] transition-[background-color,transform] duration-150 hover:bg-primary-container active:translate-y-px focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30 disabled:cursor-wait disabled:opacity-70"
            >
              {form.processing && <span className="material-symbols-outlined animate-spin text-[20px]" aria-hidden="true">progress_activity</span>}
              {form.processing ? 'Ingresando…' : 'Iniciar sesión'}
            </button>
          </form>
        </main>
      </div>
      <FlashToast />
    </>
  );
}
