import { apiFetch } from "./client";
import { InventorySummary, SalesSummary } from "../types";

export function fetchSalesSummary(from: string, to: string): Promise<SalesSummary> {
  return apiFetch<SalesSummary>(`/dashboard/sales?from=${from}&to=${to}`);
}

export function fetchInventorySummary(from: string, to: string): Promise<InventorySummary> {
  return apiFetch<InventorySummary>(`/dashboard/inventory?from=${from}&to=${to}`);
}
