import React, { useState, useRef, useEffect } from 'react';
import { RequirePermission } from '../auth/RequirePermission';
import { ClinicalPet } from '../types';

interface HeaderProps {
  onToggleMobile: () => void;
  onOpenNewAppointment: () => void;
  onSelectPet: (petId: string) => void;
  allPets: ClinicalPet[];
  currentUser: {
    name: string;
    avatarUrl: string;
    title: string;
  };
  onLogout: () => void;
  onOpenNotice: (title: string, desc: string) => void;
  onOpenPassword?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onToggleMobile,
  onOpenNewAppointment,
  onSelectPet,
  allPets,
  currentUser,
  onLogout,
  onOpenNotice,
  onOpenPassword,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showBranchMenu, setShowBranchMenu] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [currentBranch, setCurrentBranch] = useState('Sede Norte (Quirófano)');

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const branchRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const filteredPets = searchQuery.trim()
    ? allPets.filter(
        (p) =>
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.chipId.includes(searchQuery) ||
          p.tutor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.breed.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSearchResults(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
      if (branchRef.current && !branchRef.current.contains(e.target as Node)) {
        setShowBranchMenu(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setShowProfileMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="fixed top-0 left-0 lg:left-[260px] right-0 h-16 bg-surface/85 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] z-40 flex items-center justify-between px-space-md lg:px-space-lg">
      {/* Mobile Toggle & Search */}
      <div className="flex items-center gap-space-sm flex-1 max-w-xl">
        <button
          onClick={onToggleMobile}
          className="lg:hidden p-2 rounded-lg text-on-surface-variant hover:bg-surface-container"
          aria-label="Abrir menú"
        >
          <span className="material-symbols-outlined text-[24px]">menu</span>
        </button>

        {/* Global Patient Omni-Search */}
        <div className="relative w-full" ref={searchRef}>
          <div className="relative flex items-center">
            <span className="material-symbols-outlined absolute left-3.5 text-outline text-[20px] pointer-events-none">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSearchResults(true);
              }}
              onFocus={() => setShowSearchResults(true)}
              className="w-full h-11 pl-11 pr-space-md bg-surface-container-lowest rounded-full font-body-sm text-body-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary shadow-[0_1px_3px_0_rgba(15,23,42,0.05)] transition-all"
              placeholder="Buscar paciente por chip, nombre, tutor o cita..."
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 text-outline hover:text-on-surface"
              >
                <span className="material-symbols-outlined text-[16px]">close</span>
              </button>
            )}
          </div>

          {/* Search Dropdown Results */}
          {showSearchResults && searchQuery.trim() && (
            <div className="absolute left-0 right-0 top-full mt-2 bg-surface-container-lowest rounded-xl shadow-xl border border-surface-container-high/60 overflow-hidden z-50 max-h-80 overflow-y-auto">
              <div className="p-2 text-xs font-semibold uppercase text-outline bg-surface-container-low px-3">
                Pacientes Encontrados ({filteredPets.length})
              </div>
              {filteredPets.length === 0 ? (
                <div className="p-4 text-center text-sm text-on-surface-variant">
                  No se encontraron coincidencias para &quot;{searchQuery}&quot;
                </div>
              ) : (
                filteredPets.map((pet) => (
                  <div
                    key={pet.id}
                    onClick={() => {
                      onSelectPet(pet.id);
                      setShowSearchResults(false);
                      setSearchQuery('');
                    }}
                    className="p-3 hover:bg-surface-container-low cursor-pointer flex items-center justify-between border-b border-surface-container-high/30 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={pet.photoUrl}
                        alt={pet.name}
                        className="w-10 h-10 rounded-lg object-cover"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-on-surface">{pet.name}</span>
                          <span className="text-xs px-2 py-0.5 rounded-full bg-secondary-container/30 text-secondary font-semibold">
                            {pet.breed}
                          </span>
                        </div>
                        <div className="text-xs text-on-surface-variant">
                          Tutor: {pet.tutor.name} • Chip: {pet.chipId}
                        </div>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-primary flex items-center gap-1">
                      Ver Expediente
                      <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                    </span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-space-sm">
        {/* Today date pill */}
        <div className="hidden md:flex items-center gap-space-xs bg-surface-container-lowest px-space-sm py-space-xs rounded-lg text-on-surface shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <span className="material-symbols-outlined text-outline text-[18px]">
            calendar_today
          </span>
          <span className="font-label-md text-label-md font-medium text-on-surface">
            Hoy, 24 Oct
          </span>
        </div>

        {/* Clinic Branch Dropdown */}
        <div className="relative hidden lg:block" ref={branchRef}>
          <button
            onClick={() => setShowBranchMenu(!showBranchMenu)}
            className="flex items-center gap-space-xs bg-surface-container-lowest px-space-sm py-space-xs rounded-lg text-on-surface shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:bg-surface-container transition-colors"
          >
            <span className="material-symbols-outlined text-outline text-[18px]">domain</span>
            <span className="font-label-md text-label-md text-on-surface font-medium">
              {currentBranch}
            </span>
            <span className="material-symbols-outlined text-[16px] text-outline">
              arrow_drop_down
            </span>
          </button>

          {showBranchMenu && (
            <div className="absolute right-0 top-full mt-1.5 w-56 bg-surface-container-lowest rounded-xl shadow-xl border border-surface-container-high/60 py-1 z-50">
              {['Sede Norte (Quirófano)', 'Sede Centro (Consultas)', 'Hospital 24h Urgencias'].map(
                (branch) => (
                  <button
                    key={branch}
                    onClick={() => {
                      setCurrentBranch(branch);
                      setShowBranchMenu(false);
                    }}
                    className={`w-full text-left px-4 py-2 text-sm flex items-center justify-between hover:bg-surface-container-low transition-colors ${
                      currentBranch === branch ? 'font-bold text-primary' : 'text-on-surface'
                    }`}
                  >
                    <span>{branch}</span>
                    {currentBranch === branch && (
                      <span className="material-symbols-outlined text-[18px]">check</span>
                    )}
                  </button>
                )
              )}
            </div>
          )}
        </div>

        {/* Notifications Icon with Badge & Popover */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-space-sm rounded-full text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors"
            title="Notificaciones clínicas"
          >
            <span className="material-symbols-outlined text-[22px]">notifications</span>
            <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-error ring-2 ring-surface animate-pulse"></span>
          </button>

          {showNotifications && (
            <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-surface-container-lowest rounded-2xl shadow-xl border border-surface-container-high/60 overflow-hidden z-50">
              <div className="p-3.5 bg-surface-container-low border-b border-surface-container-high/40 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[20px]">
                    notifications_active
                  </span>
                  <span className="font-bold text-on-surface text-sm">Alertas del Turno</span>
                </div>
                <span className="text-xs px-2 py-0.5 rounded-full bg-error-container text-on-error-container font-bold">
                  2 Urgentes
                </span>
              </div>
              <div className="divide-y divide-surface-container-high/30 max-h-80 overflow-y-auto">
                <div
                  className="p-3.5 hover:bg-surface-container-low/60 cursor-pointer transition-colors"
                  onClick={() => {
                    setShowNotifications(false);
                    onOpenNotice(
                      'Stock Crítico de Vacuna Felina',
                      'Quedan únicamente 3 dosis de Vacuna Felina Triple en nevera B. Se requiere orden urgente a proveedor Zoetis.'
                    );
                  }}
                >
                  <div className="flex items-start gap-2.5">
                    <span className="material-symbols-outlined text-error text-[20px] mt-0.5">
                      vaccines
                    </span>
                    <div>
                      <p className="text-xs font-bold text-on-surface">
                        Stock Crítico: Vacuna Felina Triple
                      </p>
                      <p className="text-xs text-on-surface-variant mt-0.5">
                        Solo 3 unidades restantes en Box Farmacia B.
                      </p>
                      <span className="text-[10px] text-error font-semibold mt-1 block">
                        Hace 15 minutos
                      </span>
                    </div>
                  </div>
                </div>

                <div
                  className="p-3.5 hover:bg-surface-container-low/60 cursor-pointer transition-colors"
                  onClick={() => {
                    setShowNotifications(false);
                    onOpenNotice(
                      'Analítica Disponible: Bruno',
                      'Panel de hematología y bioquímica IDEXX concluido. Todos los parámetros hematológicos dentro de rangos normales de normovolemia.'
                    );
                  }}
                >
                  <div className="flex items-start gap-2.5">
                    <span className="material-symbols-outlined text-primary text-[20px] mt-0.5">
                      biotech
                    </span>
                    <div>
                      <p className="text-xs font-bold text-on-surface">
                        Analítica Sangre Recibida: Bruno (Boxer)
                      </p>
                      <p className="text-xs text-on-surface-variant mt-0.5">
                        IDEXX Lab reporta hematología completa normal.
                      </p>
                      <span className="text-[10px] text-outline font-medium mt-1 block">
                        Hace 42 minutos
                      </span>
                    </div>
                  </div>
                </div>

                <div
                  className="p-3.5 hover:bg-surface-container-low/60 cursor-pointer transition-colors"
                  onClick={() => {
                    setShowNotifications(false);
                    onSelectPet('pet-luna');
                  }}
                >
                  <div className="flex items-start gap-2.5">
                    <span className="material-symbols-outlined text-secondary text-[20px] mt-0.5">
                      schedule
                    </span>
                    <div>
                      <p className="text-xs font-bold text-on-surface">
                        Paciente en Sala: Luna (Siamés)
                      </p>
                      <p className="text-xs text-on-surface-variant mt-0.5">
                        Llegada a las 11:00 AM para revisión de otitis.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* CTA Nueva Cita (RU-REC-05) */}
        <RequirePermission permission="appointments.manage">
          <button
            onClick={onOpenNewAppointment}
            className="flex items-center gap-space-xs px-space-md py-space-xs rounded-lg bg-primary-container text-on-primary hover:bg-primary transition-colors shadow-sm font-label-md text-label-md font-semibold cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            <span className="hidden sm:inline">Nueva Cita</span>
          </button>
        </RequirePermission>

        {/* Profile Avatar & Menu */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center focus:outline-none"
          >
            <img
              alt="Profile"
              className="w-8 h-8 rounded-full object-cover ring-2 ring-primary-container hover:ring-primary transition-all cursor-pointer"
              src={currentUser.avatarUrl}
            />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 top-full mt-2 w-64 bg-surface-container-lowest rounded-xl shadow-xl border border-surface-container-high/60 py-2 z-50">
              <div className="px-4 py-2 border-b border-surface-container-high/40">
                <p className="font-bold text-sm text-on-surface">{currentUser.name}</p>
                <p className="text-xs text-on-surface-variant">{currentUser.title}</p>
                <span className="inline-block mt-1 text-[10px] px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-semibold">
                  Box 2 • Turno Activo
                </span>
              </div>
              <button
                onClick={() => {
                  setShowProfileMenu(false);
                  onOpenPassword?.();
                }}
                className="w-full text-left px-4 py-2 text-sm text-on-surface hover:bg-surface-container flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-[18px] text-outline">lock</span>
                <span>Cambiar contraseña</span>
              </button>
              <button
                onClick={() => {
                  setShowProfileMenu(false);
                  onOpenNotice(
                    'Manual de Protocolos VetCare OS',
                    'Versión del sistema: v4.8 (Compilación Sanitaria 2024.10). Conforme a normativa europea de receta veterinaria digital (Reglamento UE 2019/6).'
                  );
                }}
                className="w-full text-left px-4 py-2 text-sm text-on-surface hover:bg-surface-container flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-[18px] text-outline">help_outline</span>
                <span>Manual de Protocolos</span>
              </button>
              <button
                onClick={() => {
                  setShowProfileMenu(false);
                  onLogout();
                }}
                className="w-full text-left px-4 py-2 text-sm text-error hover:bg-error-container/30 flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-[18px]">logout</span>
                <span>Cerrar Sesión / Cambiar Usuario</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
