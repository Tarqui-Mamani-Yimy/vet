import React from 'react';
import { useRole } from './RoleContext';
import { getPermission, Permission, ROLES } from './permissions';

interface RequirePermissionProps {
  permission: Permission;
  children: React.ReactNode;
  /** 'hide' removes the element; 'lock' renders it disabled with the reason (default). */
  mode?: 'hide' | 'lock';
}

/**
 * Gates an action by permission. In 'lock' mode the action stays visible but disabled,
 * so the demo shows WHICH role is allowed and WHICH requirement backs it.
 */
export function RequirePermission({ permission, children, mode = 'lock' }: RequirePermissionProps) {
  const { can } = useRole();

  if (can(permission)) {
    return <>{children}</>;
  }

  if (mode === 'hide') {
    return null;
  }

  const definition = getPermission(permission);
  const allowedRoles = definition?.roles.map((role) => ROLES[role].label).join(', ') ?? '';
  const trace = [...(definition?.requirements ?? []), ...(definition?.rules ?? [])].join(', ');

  return (
    <span
      className="relative inline-flex opacity-50 cursor-not-allowed"
      title={`Sin permiso. Permitido para: ${allowedRoles} (${trace})`}
    >
      <span className="pointer-events-none select-none">{children}</span>
      <span className="material-symbols-outlined absolute -top-1.5 -right-1.5 text-[14px] text-error bg-surface-container-lowest rounded-full">
        lock
      </span>
    </span>
  );
}
