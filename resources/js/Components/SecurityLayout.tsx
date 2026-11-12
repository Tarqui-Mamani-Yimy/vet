import React, { useEffect, useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { RoleProvider } from '../auth/RoleContext';
import { AuthUser, PageProps } from '../types';

interface SecurityLayoutProps {
  children: React.ReactNode;
  currentView: string;
}

export function SecurityLayout({ children, currentView }: SecurityLayoutProps) {
  const { auth, flash } = usePage<PageProps>().props;
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    const message = flash.success || flash.error;
    if (message) {
      setToast({ type: flash.success ? 'success' : 'error', message });
      const timeout = window.setTimeout(() => setToast(null), 4500);
      return () => window.clearTimeout(timeout);
    }
  }, [flash.error, flash.success]);

  if (!auth.user) {
    return <>{children}</>;
  }

  const currentUser = {
    name: auth.user.name,
    title: auth.user.role_label,
    avatarUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(auth.user.name)}&background=005c55&color=fff`,
  };

  return (
    <RoleProvider role={auth.user.role}>
      <div className="min-h-screen bg-surface font-body-md text-on-surface antialiased">
        <Sidebar
          currentView={currentView}
          onNavigate={(view) => router.visit(view === 'dashboard' ? '/dashboard' : `/${view}`)}
          onLogout={() => router.post('/logout')}
          currentUser={currentUser}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
        />
        <div className="min-h-screen lg:pl-[260px]">
          <Header
            onToggleMobile={() => setMobileOpen((open) => !open)}
            onOpenNewAppointment={() => router.visit('/agenda')}
            onSelectPet={() => router.visit('/directorio')}
            allPets={[]}
            currentUser={currentUser}
            onLogout={() => router.post('/logout')}
            onOpenNotice={() => undefined}
            onOpenPassword={() => router.visit('/profile/password')}
          />
          <main className="min-h-screen w-full bg-surface px-space-md pb-space-2xl pt-20 lg:px-space-lg">
            {children}
          </main>
        </div>
        {toast && (
          <div
            role="status"
            className={`fixed right-4 top-4 z-[70] flex max-w-sm items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold shadow-lg ${
              toast.type === 'success'
                ? 'bg-secondary-container text-on-secondary-container'
                : 'bg-error-container text-on-error-container'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">
              {toast.type === 'success' ? 'check_circle' : 'error'}
            </span>
            {toast.message}
          </div>
        )}
      </div>
    </RoleProvider>
  );
}
