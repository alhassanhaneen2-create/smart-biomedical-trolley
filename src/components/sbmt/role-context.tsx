import { createContext, useContext, useState, type ReactNode } from "react";

export const ROLES = ["Biomedical Engineer", "Maintenance Supervisor", "System Administrator"] as const;
export type Role = (typeof ROLES)[number];

export const PERMISSIONS: Record<Role, { label: string; canApprove: boolean; canConfigure: boolean }> = {
  "Biomedical Engineer": { label: "Technician access", canApprove: false, canConfigure: false },
  "Maintenance Supervisor": { label: "Approve & assign", canApprove: true, canConfigure: false },
  "System Administrator": { label: "Full access", canApprove: true, canConfigure: true },
};

const Ctx = createContext<{ role: Role; setRole: (r: Role) => void }>({
  role: "Biomedical Engineer",
  setRole: () => {},
});

export function RoleProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<Role>("Biomedical Engineer");
  return <Ctx.Provider value={{ role, setRole }}>{children}</Ctx.Provider>;
}

export const useRole = () => useContext(Ctx);
