import { apiFetch } from "./client";
import { AuditEntry, Outlet, OutletType, StaffRole, StaffUser } from "../types";

interface CreateStaffPayload {
  name: string;
  email: string;
  password: string;
  role: StaffRole;
  outletId?: string;
  monthlyTarget?: number;
}

interface UpdateStaffPayload {
  name?: string;
  email?: string;
  password?: string;
  role?: StaffRole;
  outletId?: string | null;
  monthlyTarget?: number | null;
}

export function fetchStaffUsers(): Promise<{ users: StaffUser[] }> {
  return apiFetch<{ users: StaffUser[] }>("/users/staff");
}

export function createStaffUser(payload: CreateStaffPayload): Promise<{ user: StaffUser }> {
  return apiFetch<{ user: StaffUser }>("/users", { method: "POST", body: JSON.stringify(payload) });
}

export function updateStaffUser(id: string, payload: UpdateStaffPayload): Promise<{ user: StaffUser }> {
  return apiFetch<{ user: StaffUser }>(`/users/${id}`, { method: "PATCH", body: JSON.stringify(payload) });
}

export function setUserActive(id: string, isActive: boolean): Promise<{ user: StaffUser }> {
  return apiFetch<{ user: StaffUser }>(`/users/${id}/active`, {
    method: "PATCH",
    body: JSON.stringify({ isActive }),
  });
}

export function createOutlet(payload: { name: string; type: OutletType }): Promise<{ outlet: Outlet }> {
  return apiFetch<{ outlet: Outlet }>("/outlets", { method: "POST", body: JSON.stringify(payload) });
}

export function renameOutlet(id: string, name: string): Promise<{ outlet: Outlet }> {
  return apiFetch<{ outlet: Outlet }>(`/outlets/${id}`, { method: "PATCH", body: JSON.stringify({ name }) });
}

export function setOutletActive(id: string, isActive: boolean): Promise<{ outlet: Outlet }> {
  return apiFetch<{ outlet: Outlet }>(`/outlets/${id}/active`, {
    method: "PATCH",
    body: JSON.stringify({ isActive }),
  });
}

interface AuditTrailParams {
  from: string;
  to: string;
  outletId?: string;
  userId?: string;
}

export function fetchAuditTrail(
  params: AuditTrailParams,
): Promise<{ from: string; to: string; entries: AuditEntry[]; totalCount: number }> {
  const qs = new URLSearchParams(
    Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined)) as Record<string, string>,
  );
  return apiFetch(`/audit?${qs.toString()}`);
}
