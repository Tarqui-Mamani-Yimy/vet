import React, { createContext, useContext } from 'react';
import { can as roleCan, Permission, Role } from './permissions';

interface RoleContextValue {
  role: Role | null;
  can: (permission: Permission) => boolean;
}

const RoleContext = createContext<RoleContextValue>({
  role: null,
  can: () => false,
});

export function RoleProvider({ role, children }: { role: Role | null; children: React.ReactNode }) {
  return (
    <RoleContext.Provider value={{ role, can: (permission) => roleCan(role, permission) }}>
      {children}
    </RoleContext.Provider>
  );
}

export function useRole(): RoleContextValue {
  return useContext(RoleContext);
}
