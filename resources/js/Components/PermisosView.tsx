import React, { useMemo, useState } from 'react';
import { useRole } from '../auth/RoleContext';
import { BUSINESS_RULES, PERMISSIONS, PermissionModule, Role, ROLES } from '../auth/permissions';

const ROLE_ORDER: Role[] = ['administrador', 'veterinario', 'recepcionista'];

export const PermisosView: React.FC = () => {
  const { role: currentRole } = useRole();
  const [highlightedRole, setHighlightedRole] = useState<Role | null>(currentRole);

  const modules = useMemo(() => {
    const grouped = new Map<PermissionModule, typeof PERMISSIONS>();
    PERMISSIONS.forEach((permission) => {
      grouped.set(permission.module, [...(grouped.get(permission.module) ?? []), permission]);
    });
    return Array.from(grouped.entries());
  }, []);

  const countFor = (role: Role) => PERMISSIONS.filter((permission) => permission.roles.includes(role)).length;

  return (
    <div className="max-w-7xl mx-auto py-space-lg space-y-space-lg">
      <div>
        <h1 className="font-headline-md text-headline-md font-bold text-on-surface">Matriz de Permisos por Rol</h1>
        <p className="font-body-md text-body-md text-on-surface-variant mt-1">
          Funcionalidades del sistema y qué actor puede ejecutarlas, trazadas a los requerimientos (RU) y reglas de negocio (RN) del acta de reunión.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md">
        {ROLE_ORDER.map((role) => {
          const isHighlighted = highlightedRole === role;
          return (
            <button
              key={role}
              onClick={() => setHighlightedRole(isHighlighted ? null : role)}
              className={`text-left rounded-xl p-space-md border transition-all ${
                isHighlighted
                  ? 'bg-primary-container text-on-primary border-primary shadow-md'
                  : 'bg-surface-container-lowest border-surface-container-high hover:border-primary/40'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="material-symbols-outlined text-[28px]">{ROLES[role].icon}</span>
                <span className="font-label-sm text-label-sm font-bold">{ROLES[role].code}</span>
              </div>
              <div className="font-headline-sm text-headline-sm font-bold mt-space-sm">{ROLES[role].label}</div>
              <p className={`font-body-sm text-body-sm mt-1 ${isHighlighted ? '' : 'text-on-surface-variant'}`}>
                {ROLES[role].description}
              </p>
              <div className="font-label-md text-label-md font-semibold mt-space-sm">
                {countFor(role)} de {PERMISSIONS.length} permisos
                {currentRole === role && ' · Tu rol actual'}
              </div>
            </button>
          );
        })}
      </div>

      <div className="rounded-xl bg-surface-container-lowest border border-surface-container-high overflow-x-auto">
        <table className="w-full min-w-[760px] text-left">
          <thead>
            <tr className="border-b border-surface-container-high bg-surface-container-low">
              <th className="px-space-md py-space-sm font-label-md text-label-md text-on-surface-variant">Funcionalidad</th>
              <th className="px-space-sm py-space-sm font-label-md text-label-md text-on-surface-variant">Trazabilidad</th>
              {ROLE_ORDER.map((role) => (
                <th
                  key={role}
                  className={`px-space-sm py-space-sm font-label-md text-label-md text-center ${
                    highlightedRole === role ? 'text-primary font-bold' : 'text-on-surface-variant'
                  }`}
                >
                  {ROLES[role].label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {modules.map(([module, permissions]) => (
              <React.Fragment key={module}>
                <tr className="bg-surface-container">
                  <td colSpan={2 + ROLE_ORDER.length} className="px-space-md py-space-xs font-label-md text-label-md font-bold uppercase tracking-wide text-on-surface">
                    {module}
                  </td>
                </tr>
                {permissions.map((permission) => (
                  <tr key={permission.key} className="border-b border-surface-container-high/60">
                    <td className="px-space-md py-space-sm font-body-sm text-body-sm text-on-surface">{permission.label}</td>
                    <td className="px-space-sm py-space-sm">
                      <div className="flex flex-wrap gap-1">
                        {permission.requirements.map((code) => (
                          <span key={code} className="px-1.5 py-0.5 rounded bg-secondary-container/40 text-on-secondary-container font-label-sm text-label-sm">
                            {code}
                          </span>
                        ))}
                        {permission.rules.map((code) => (
                          <span
                            key={code}
                            title={BUSINESS_RULES[code]}
                            className="px-1.5 py-0.5 rounded bg-error-container/50 text-on-error-container font-label-sm text-label-sm cursor-help"
                          >
                            {code}
                          </span>
                        ))}
                      </div>
                    </td>
                    {ROLE_ORDER.map((role) => {
                      const allowed = permission.roles.includes(role);
                      return (
                        <td
                          key={role}
                          className={`px-space-sm py-space-sm text-center ${highlightedRole === role ? 'bg-primary/5' : ''}`}
                        >
                          <span
                            className={`material-symbols-outlined text-[20px] ${allowed ? 'text-primary' : 'text-outline/50'}`}
                            aria-label={allowed ? 'Permitido' : 'No permitido'}
                          >
                            {allowed ? 'check_circle' : 'block'}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>

      <div className="rounded-xl bg-surface-container-lowest border border-surface-container-high p-space-md">
        <h2 className="font-headline-sm text-headline-sm font-bold text-on-surface mb-space-sm">Reglas de negocio aplicadas</h2>
        <ul className="space-y-space-xs">
          {Object.entries(BUSINESS_RULES).map(([code, text]) => (
            <li key={code} className="flex gap-space-sm font-body-sm text-body-sm text-on-surface">
              <span className="font-bold text-error shrink-0">{code}</span>
              <span>{text}</span>
            </li>
          ))}
        </ul>
        <p className="font-body-sm text-body-sm text-on-surface-variant mt-space-sm">
          El Propietario / Tutor (C-04) es un actor externo sin acceso al sistema en la primera versión (RU-FUT-01).
        </p>
      </div>
    </div>
  );
};

export default PermisosView;
