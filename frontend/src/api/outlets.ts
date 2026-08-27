import { apiFetch } from "./client";
import { Outlet } from "../types";

export function fetchOutlets(opts?: { includeInactive?: boolean }): Promise<{ outlets: Outlet[] }> {
  const qs = opts?.includeInactive ? "?includeInactive=true" : "";
  return apiFetch<{ outlets: Outlet[] }>(`/outlets${qs}`);
}
