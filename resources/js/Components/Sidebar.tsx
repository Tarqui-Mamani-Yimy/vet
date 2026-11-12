import React from 'react';
import { useRole } from '../auth/RoleContext';
import { canAccessView, ROLES, VIEW_ACCESS } from '../auth/permissions';

interface SidebarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  onLogout: () => void;
  currentUser: {
    name: string;
    title: string;
    avatarUrl: string;
  };
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onNavigate,
  onLogout,
  currentUser,
  mobileOpen,
  onCloseMobile
}) => {
  const { role } = useRole();
  const navItems = VIEW_ACCESS.filter((item) => canAccessView(role, item.id));
  const sections = Array.from(new Set(navItems.map((item) => item.section)));

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden backdrop-blur-xs transition-opacity"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed left-0 top-0 h-full w-[260px] bg-surface-container-lowest z-50 flex flex-col justify-between shadow-[0_1px_8px_rgba(0,0,0,0.04)] transition-transform duration-200 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col flex-1 overflow-y-auto">
          {/* Brand Logo Header */}
          <div className="px-space-md py-space-md flex items-center justify-between border-b border-surface-container-high/40">
            <div
              className="flex items-center gap-space-sm cursor-pointer"
              onClick={() => {
                onNavigate('dashboard');
                onCloseMobile();
              }}
            >
              <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-on-primary shadow-xs">
                <span className="material-symbols-outlined text-[22px]">pets</span>
              </div>
              <div className="flex flex-col">
                <span className="font-headline-sm text-headline-sm text-on-surface leading-none font-bold">
                  VetCare OS
                </span>
                <span className="font-label-sm text-label-sm text-on-surface-variant mt-0.5">
                  Central Clínica
                </span>
              </div>
            </div>

            {/* Mobile close button */}
            <button
              className="lg:hidden p-1 text-on-surface-variant hover:text-on-surface"
              onClick={onCloseMobile}
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>

          {/* Clinical Room Active Indicator */}
          <div className="px-space-md pt-space-sm pb-space-xs">
            <div className="flex items-center justify-between px-space-sm py-space-xs rounded-lg bg-surface-container-low text-on-surface">
              <div className="flex items-center gap-space-xs">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                <span className="font-label-sm text-label-sm text-on-surface font-semibold">
                  Rol activo
                </span>
              </div>
              <span className="font-label-sm text-label-sm px-space-xs py-space-2xs rounded-full bg-secondary-container text-on-secondary-container font-semibold">
                {role ? ROLES[role].label : 'Sin rol'}
              </span>
            </div>
          </div>

          {sections.map((section) => (
          <React.Fragment key={section}>
          {/* Section Category Header */}
          <div className="px-space-md py-space-xs">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline px-space-xs">
              {section}
            </span>
          </div>

          {/* Nav Links */}
          <nav className="px-space-sm space-y-space-2xs">
            {navItems.filter((item) => item.section === section).map((item) => {
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onNavigate(item.id);
                    onCloseMobile();
                  }}
                  className={`w-full flex items-center gap-space-sm px-space-sm py-space-sm rounded-lg transition-all text-left ${
                    isActive
                      ? 'bg-primary-container text-on-primary font-semibold shadow-sm'
                      : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                  <span className="font-label-lg text-label-lg">{item.label}</span>
                </button>
              );
            })}
          </nav>
          </React.Fragment>
          ))}
        </div>

        {/* Doctor Profile Footer with Switch User */}
        <div className="p-space-sm bg-surface-container-low mx-space-sm mb-space-sm rounded-xl border border-surface-container-high/60">
          <div className="flex items-center gap-space-sm">
            <img
              alt="Profile"
              className="w-9 h-9 rounded-full object-cover shadow-sm ring-1 ring-primary/20"
              src={currentUser.avatarUrl}
            />
            <div className="flex flex-col flex-1 min-w-0">
              <span className="font-label-md text-label-md text-on-surface font-semibold truncate">
                {currentUser.name}
              </span>
              <span className="font-label-sm text-label-sm text-on-surface-variant truncate">
                {currentUser.title}
              </span>
            </div>
            <div className="flex items-center">
              <button
                onClick={onLogout}
                className="text-on-surface-variant hover:text-error p-space-2xs rounded-lg hover:bg-surface-container transition-colors"
                title="Cambiar de usuario o Cerrar sesión"
              >
                <span className="material-symbols-outlined text-[18px]">logout</span>
              </button>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
