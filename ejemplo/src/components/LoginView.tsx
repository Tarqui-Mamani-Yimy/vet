import React, { useState } from 'react';

interface LoginViewProps {
  onLoginSuccess: (user: { name: string; title: string; avatarUrl: string; email: string }) => void;
  onOpenNotice: (title: string, desc: string) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLoginSuccess, onOpenNotice }) => {
  const [clinicalId, setClinicalId] = useState('dra.jenkins@vetcare.com');
  const [password, setPassword] = useState('VetClinica2025*');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleRoleSelect = (email: string, name: string, title: string, avatarUrl: string) => {
    setClinicalId(email);
    setPassword('VetClinica2025*');
    // Simulate auto-login or quick credential fill
    doLogin({ name, title, avatarUrl, email });
  };

  const doLogin = (userToLog?: { name: string; title: string; avatarUrl: string; email: string }) => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
      setTimeout(() => {
        if (userToLog) {
          onLoginSuccess(userToLog);
        } else {
          // Determine from clinicalId
          if (clinicalId.toLowerCase().includes('silva')) {
            onLoginSuccess({
              name: 'Dr. Marco Silva',
              title: 'Cirugía & Quirófano',
              avatarUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=150&auto=format&fit=crop&q=80',
              email: clinicalId
            });
          } else if (clinicalId.toLowerCase().includes('recepcion')) {
            onLoginSuccess({
              name: 'Recepción Central',
              title: 'Admisión & Triaje',
              avatarUrl: 'https://images.unsplash.com/photo-1594824813511-4091a13e00d7?w=150&auto=format&fit=crop&q=80',
              email: clinicalId
            });
          } else {
            onLoginSuccess({
              name: 'Dra. Sarah Jenkins',
              title: 'Directora Médica',
              avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAnx37aFupY2StBOvXFf1FeZFC3GXzlnDVUM7wTpuxO3NcpHsx4Io78j-Mhd8QBfPyGJbY0f8WHuCDNnppcnIrL4tbRh2bJTgU_VVtN4NF2AGU_nC0CWXDs0NTN5pU1Uc0DFDw7ClFl4OQJbjJZAj3_tFkFn_BRy0Ny5O484gmlNVm_nLmkcAZsQijdL1EGkwgy5TAooLiUWd1mXUcNWIqt0rziOrtKLuqEkpdR91GK7JxTPDRnFG3r',
              email: clinicalId
            });
          }
        }
      }, 700);
    }, 800);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    doLogin();
  };

  return (
    <div className="w-full min-h-screen bg-surface flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-lg my-8">
        <div className="rounded-2xl bg-surface-container-lowest p-8 lg:p-10 shadow-xl border border-surface-container-high/60">
          {/* Logo & Brand Header */}
          <div className="flex flex-col items-center text-center mb-8">
            <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center text-on-primary shadow-md mb-3.5">
              <span className="material-symbols-outlined text-[32px]">pets</span>
            </div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="font-headline-lg text-headline-lg font-bold text-on-surface tracking-tight">
                VetCare OS
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-label-sm font-label-sm bg-secondary-container/30 text-secondary font-bold">
                v4.8
              </span>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Acceso Seguro para Personal y Facultativos Sanitarios
            </p>
          </div>

          {/* Formulario Principal */}
          <form className="space-y-4" onSubmit={handleSubmit}>
            {/* Campo 1: Identificador o Colegiado */}
            <div className="space-y-1.5">
              <label
                className="block font-label-md text-label-md text-on-surface text-left"
                htmlFor="clinicalId"
              >
                Correo Corporativo o Nº Colegiado
              </label>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-3.5 text-on-surface-variant text-[20px] pointer-events-none">
                  badge
                </span>
                <input
                  id="clinicalId"
                  name="clinicalId"
                  value={clinicalId}
                  onChange={(e) => setClinicalId(e.target.value)}
                  className="w-full h-11 pl-11 pr-4 bg-surface-container-low/50 hover:bg-surface-container-low focus:bg-surface-container-lowest rounded-lg border border-outline-variant/50 text-body-md font-body-md text-on-surface placeholder:text-on-surface-variant/60 shadow-xs focus:outline-none focus:border-primary transition-all"
                  placeholder="dra.jenkins@vetcare.com o COL-28091"
                  required
                  type="text"
                />
              </div>
            </div>

            {/* Campo 2: Contraseña de Acceso */}
            <div className="space-y-1.5">
              <label
                className="block font-label-md text-label-md text-on-surface text-left"
                htmlFor="password"
              >
                Contraseña de Acceso
              </label>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-3.5 text-on-surface-variant text-[20px] pointer-events-none">
                  key
                </span>
                <input
                  id="password"
                  name="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-11 pl-11 pr-11 bg-surface-container-low/50 hover:bg-surface-container-low focus:bg-surface-container-lowest rounded-lg border border-outline-variant/50 text-body-md font-body-md text-on-surface placeholder:text-on-surface-variant/60 shadow-xs focus:outline-none focus:border-primary transition-all"
                  placeholder="••••••••••••"
                  required
                  type={showPassword ? 'text' : 'password'}
                />
                <button
                  type="button"
                  aria-label="Mostrar u ocultar contraseña"
                  className="absolute right-3 text-on-surface-variant hover:text-primary transition-colors flex items-center justify-center p-1"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  <span className="material-symbols-outlined text-[20px]">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            {/* Enlace Recuperar Contraseña */}
            <div className="pt-1 flex items-center justify-end">
              <button
                type="button"
                onClick={() =>
                  onOpenNotice(
                    'Restablecimiento de Credenciales',
                    'Se ha enviado un enlace seguro al correo registrado del facultativo y al administrador de la clínica (Guardia TI Ext. 409).'
                  )
                }
                className="font-label-sm text-label-sm font-semibold text-primary hover:text-secondary hover:underline transition-colors flex items-center gap-1 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">lock_reset</span>
                <span>¿Olvidaste tu contraseña? Solicitar restablecimiento</span>
              </button>
            </div>

            {/* Botón CTA Principal */}
            <button
              disabled={loading || success}
              className="w-full h-11 mt-3 bg-primary hover:bg-primary-container text-on-primary font-label-lg text-label-lg rounded-lg shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-2 group cursor-pointer disabled:opacity-80"
              type="submit"
            >
              {loading ? (
                <>
                  <span className="material-symbols-outlined text-[20px] animate-spin">
                    progress_activity
                  </span>
                  <span>Validando Credenciales Sanitarias...</span>
                </>
              ) : success ? (
                <>
                  <span className="material-symbols-outlined text-[20px]">check_circle</span>
                  <span>Acceso Concedido</span>
                </>
              ) : (
                <>
                  <span>Entrar a VetCare OS</span>
                  <span className="material-symbols-outlined text-[20px] group-hover:translate-x-1 transition-transform">
                    arrow_forward
                  </span>
                </>
              )}
            </button>
          </form>

          {/* Separador Estilizado */}
          <div className="relative my-6 flex items-center justify-center">
            <div className="w-full bg-surface-container-high h-[1px]"></div>
            <span className="absolute bg-surface-container-lowest px-3 font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant font-semibold">
              Accesos Rápidos • Roles de Turno
            </span>
          </div>

          {/* Selector Rápido de Roles */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              onClick={() =>
                handleRoleSelect(
                  'dra.jenkins@vetcare.com',
                  'Dra. Sarah Jenkins',
                  'Directora Médica',
                  'https://lh3.googleusercontent.com/aida-public/AB6AXuAnx37aFupY2StBOvXFf1FeZFC3GXzlnDVUM7wTpuxO3NcpHsx4Io78j-Mhd8QBfPyGJbY0f8WHuCDNnppcnIrL4tbRh2bJTgU_VVtN4NF2AGU_nC0CWXDs0NTN5pU1Uc0DFDw7ClFl4OQJbjJZAj3_tFkFn_BRy0Ny5O484gmlNVm_nLmkcAZsQijdL1EGkwgy5TAooLiUWd1mXUcNWIqt0rziOrtKLuqEkpdR91GK7JxTPDRnFG3r'
                )
              }
              type="button"
              className="p-3 rounded-xl bg-surface-container-low hover:bg-secondary-container/20 border border-surface-container-high/40 text-left transition-all flex flex-col justify-between group cursor-pointer"
            >
              <div className="flex items-center justify-between w-full">
                <span className="material-symbols-outlined text-primary text-[18px] group-hover:scale-110 transition-transform">
                  stethoscope
                </span>
                <span className="w-2 h-2 rounded-full bg-secondary"></span>
              </div>
              <div className="mt-2.5">
                <p className="font-label-sm text-label-sm font-bold text-on-surface truncate">
                  Dra. Jenkins
                </p>
                <p className="font-body-sm text-body-sm text-on-surface-variant text-[11px] truncate">
                  Directora Médica
                </p>
              </div>
            </button>

            <button
              onClick={() =>
                handleRoleSelect(
                  'm.silva@vetcare.com',
                  'Dr. Marco Silva',
                  'Cirugía & Quirófano',
                  'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=150&auto=format&fit=crop&q=80'
                )
              }
              type="button"
              className="p-3 rounded-xl bg-surface-container-low hover:bg-secondary-container/20 border border-surface-container-high/40 text-left transition-all flex flex-col justify-between group cursor-pointer"
            >
              <div className="flex items-center justify-between w-full">
                <span className="material-symbols-outlined text-primary text-[18px] group-hover:scale-110 transition-transform">
                  vaccines
                </span>
                <span className="w-2 h-2 rounded-full bg-secondary"></span>
              </div>
              <div className="mt-2.5">
                <p className="font-label-sm text-label-sm font-bold text-on-surface truncate">
                  Dr. Marco Silva
                </p>
                <p className="font-body-sm text-body-sm text-on-surface-variant text-[11px] truncate">
                  Cirugía & Quirófano
                </p>
              </div>
            </button>

            <button
              onClick={() =>
                handleRoleSelect(
                  'recepcion.urgencias@vetcare.com',
                  'Recepción Central',
                  'Admisión & Triaje',
                  'https://images.unsplash.com/photo-1594824813511-4091a13e00d7?w=150&auto=format&fit=crop&q=80'
                )
              }
              type="button"
              className="p-3 rounded-xl bg-surface-container-low hover:bg-secondary-container/20 border border-surface-container-high/40 text-left transition-all flex flex-col justify-between group cursor-pointer"
            >
              <div className="flex items-center justify-between w-full">
                <span className="material-symbols-outlined text-primary text-[18px] group-hover:scale-110 transition-transform">
                  emergency
                </span>
                <span className="w-2 h-2 rounded-full bg-secondary"></span>
              </div>
              <div className="mt-2.5">
                <p className="font-label-sm text-label-sm font-bold text-on-surface truncate">
                  Recepción
                </p>
                <p className="font-body-sm text-body-sm text-on-surface-variant text-[11px] truncate">
                  Admisión & Triaje
                </p>
              </div>
            </button>
          </div>

          {/* Pie de Seguridad */}
          <div className="pt-6 mt-6 border-t border-surface-container-high/60 flex flex-col items-center gap-2 text-center text-on-surface-variant">
            <div className="flex items-center gap-1.5 font-label-sm text-label-sm">
              <span className="material-symbols-outlined text-[16px] text-primary">security</span>
              <span>Cifrado SSL 256-bit • RGPD ISO 27701</span>
            </div>
            <div className="flex items-center gap-4 font-label-sm text-label-sm pt-1">
              <button
                type="button"
                onClick={() =>
                  onOpenNotice(
                    'Guardia Técnica TI 24/7',
                    'Línea de soporte interno disponible las 24 horas: Extensión 409 o email soporte-hospital@vetcare.org'
                  )
                }
                className="hover:text-primary transition-colors cursor-pointer"
              >
                Guardia TI 24/7 (Ext. 409)
              </button>
              <span>•</span>
              <button
                type="button"
                onClick={() =>
                  onOpenNotice(
                    'Manual de Usuario VetCare OS',
                    'Acceso a la guía clínica rápida, normas de prescripción farmacológica y protocolos de bioseguridad.'
                  )
                }
                className="hover:text-primary transition-colors cursor-pointer"
              >
                Manual de Uso
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
