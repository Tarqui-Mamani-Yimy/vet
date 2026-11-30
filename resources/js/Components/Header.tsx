import React, { useEffect, useRef, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { RequirePermission } from '../auth/RequirePermission';
import { PageProps } from '../types';
import { UserAvatar } from './UserAvatar';

interface HeaderProps {
  onToggleMobile: () => void;
  onOpenNewAppointment: () => void;
  currentUser: { name: string; title: string };
  onLogout: () => void;
  onOpenPassword: () => void;
}

function formatToday(isoDate: string | undefined): string {
  const date = isoDate ? new Date(`${isoDate}T12:00:00`) : new Date();
  const text = date.toLocaleDateString('es-BO', { weekday: 'long', day: 'numeric', month: 'long' });

  return text.charAt(0).toUpperCase() + text.slice(1);
}

export const Header: React.FC<HeaderProps> = ({ onToggleMobile, onOpenNewAppointment, currentUser, onLogout, onOpenPassword }) => {
  const { header } = usePage<PageProps>().props;
  const alerts = header?.alerts ?? [];
  const pending = alerts.reduce((total, alert) => total + alert.count, 0);
  const [query, setQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) setShowNotifications(false);
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) setShowProfileMenu(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const search = (event: React.FormEvent) => {
    event.preventDefault();
    if (query.trim() !== '') router.get('/directorio', { q: query.trim() });
  };

  return (
    <header className="fixed left-0 right-0 top-0 z-40 flex h-16 items-center justify-between gap-3 bg-surface/85 px-space-md shadow-[0_1px_8px_rgba(0,0,0,0.04)] backdrop-blur-xl lg:left-[260px] lg:px-space-lg">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <button type="button" onClick={onToggleMobile} aria-label="Abrir menú" className="rounded-full p-2 text-on-surface-variant hover:bg-surface-container lg:hidden">
          <span className="material-symbols-outlined text-[24px]">menu</span>
        </button>

        <form onSubmit={search} role="search" className="relative w-full max-w-md">
          <span className="material-symbols-outlined pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[20px] text-outline">search</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Buscar propietario o mascota"
            placeholder="Buscar propietario, CI, teléfono o mascota…"
            className="h-11 w-full rounded-full bg-surface-container-lowest pl-11 pr-4 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </form>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <div className="hidden text-right leading-tight md:block">
          <p className="text-sm font-bold text-on-surface">{header?.clinic_name}</p>
          <p className="text-xs text-on-surface-variant">{formatToday(header?.today)}</p>
        </div>

        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setShowNotifications((open) => !open)}
            aria-label={pending > 0 ? `Alertas: ${pending} pendientes` : 'Alertas: nada pendiente'}
            aria-expanded={showNotifications}
            className="relative rounded-full p-2 text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface"
          >
            <span className="material-symbols-outlined text-[22px]">notifications</span>
            {pending > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-error px-1 text-[10px] font-bold text-on-error">
                {pending > 99 ? '99+' : pending}
              </span>
            )}
          </button>
          {showNotifications && (
            <div className="absolute right-0 top-full z-50 mt-2 w-80 overflow-hidden rounded-xl border border-surface-container-high/60 bg-surface-container-lowest shadow-xl">
              <p className="border-b border-surface-container-high/60 px-4 py-3 text-sm font-bold text-on-surface">Pendientes de hoy</p>
              {alerts.length === 0 ? (
                <p className="px-4 py-6 text-center text-sm text-on-surface-variant">No hay nada pendiente.</p>
              ) : (
                <ul className="divide-y divide-surface-container-high/40">
                  {alerts.map((alert) => (
                    <li key={alert.key}>
                      <Link href={alert.href} onClick={() => setShowNotifications(false)} className="flex items-center justify-between gap-3 px-4 py-3 text-sm hover:bg-surface-container-low">
                        <span className="text-on-surface">{alert.label}</span>
                        <span className="rounded-full bg-error-container px-2.5 py-0.5 text-xs font-bold text-on-error-container">{alert.count}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <RequirePermission permission="appointments.manage">
          <button type="button" onClick={onOpenNewAppointment} className="hidden items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-bold text-on-primary hover:bg-primary-container sm:inline-flex">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
            Nueva cita
          </button>
        </RequirePermission>

        <div className="relative" ref={profileRef}>
          <button type="button" onClick={() => setShowProfileMenu((open) => !open)} aria-label="Menú de usuario" aria-expanded={showProfileMenu} className="rounded-full">
            <UserAvatar name={currentUser.name} className="h-9 w-9 text-xs" />
          </button>
          {showProfileMenu && (
            <div className="absolute right-0 top-full z-50 mt-2 w-60 rounded-xl border border-surface-container-high/60 bg-surface-container-lowest py-2 shadow-xl">
              <div className="border-b border-surface-container-high/60 px-4 pb-3 pt-1">
                <p className="truncate text-sm font-bold text-on-surface">{currentUser.name}</p>
                <p className="text-xs text-on-surface-variant">{currentUser.title}</p>
              </div>
              <button type="button" onClick={() => { setShowProfileMenu(false); onOpenPassword(); }} className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-on-surface hover:bg-surface-container-low">
                <span className="material-symbols-outlined text-[18px] text-on-surface-variant">lock_reset</span>
                Cambiar contraseña
              </button>
              <button type="button" onClick={() => { setShowProfileMenu(false); onLogout(); }} className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-error hover:bg-error-container/40">
                <span className="material-symbols-outlined text-[18px]">logout</span>
                Cerrar sesión
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
