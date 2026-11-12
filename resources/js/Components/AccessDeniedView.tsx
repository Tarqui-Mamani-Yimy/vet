import React from 'react';
import { useRole } from '../auth/RoleContext';
import { AppView, getPermission, ROLES, VIEW_ACCESS } from '../auth/permissions';

interface AccessDeniedViewProps {
  view: AppView | 'login';
  onNavigate: (view: AppView) => void;
}

export const AccessDeniedView: React.FC<AccessDeniedViewProps> = ({ view, onNavigate }) => {
  const { role } = useRole();
  const entry = VIEW_ACCESS.find((item) => item.id === view);
  const requiredPermissions = (entry?.anyOf ?? []).map((key) => getPermission(key)).filter(Boolean);

  return (
    <div className="max-w-2xl mx-auto py-space-2xl text-center">
      <span className="material-symbols-outlined text-[56px] text-error">lock</span>
      <h1 className="font-headline-md text-headline-md font-bold text-on-surface mt-space-sm">Acceso denegado</h1>
      <p className="font-body-md text-body-md text-on-surface-variant mt-space-xs">
        El rol <strong>{role ? ROLES[role].label : 'actual'}</strong> no tiene acceso a
        {' '}<strong>{entry?.label ?? view}</strong> (RU-SIS-02).
      </p>

      {requiredPermissions.length > 0 && (
        <div className="mt-space-md rounded-xl bg-surface-container-lowest border border-surface-container-high p-space-md text-left space-y-space-xs">
          <p className="font-label-md text-label-md font-semibold text-on-surface">Requiere alguno de estos permisos:</p>
          {requiredPermissions.map((permission) => (
            <div key={permission!.key} className="font-body-sm text-body-sm text-on-surface-variant">
              • {permission!.label} — {permission!.roles.map((allowed) => ROLES[allowed].label).join(', ')}
              {' '}({permission!.requirements.join(', ')})
            </div>
          ))}
        </div>
      )}

      <div className="flex justify-center gap-space-sm mt-space-md">
        <button
          onClick={() => onNavigate('dashboard')}
          className="px-space-md py-space-xs rounded-lg bg-primary-container text-on-primary font-label-md text-label-md font-semibold"
        >
          Ir al panel
        </button>
        <button
          onClick={() => onNavigate('permisos')}
          className="px-space-md py-space-xs rounded-lg bg-surface-container text-on-surface font-label-md text-label-md font-semibold"
        >
          Ver matriz de permisos
        </button>
      </div>
    </div>
  );
};

export default AccessDeniedView;
