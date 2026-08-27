import { apiFetch } from "./client";
import {
  CallActivity,
  CallActivityEntry,
  Footfall,
  FootfallEntry,
  PlatformSales,
  PlatformSalesEntry,
  SalesEntry,
} from "../types";

interface CreateSalesEntryPayload {
  date: string;
  orders: number;
  totalAmount: number;
  footfall?: Footfall;
  callActivity?: CallActivity;
  platformSales?: PlatformSales;
}

interface CreateSalesEntryResponse {
  salesEntry: SalesEntry;
  footfallEntry: FootfallEntry | null;
  callActivityEntry: CallActivityEntry | null;
  platformSalesEntry: PlatformSalesEntry | null;
}

interface MySalesEntriesResponse {
  entries: SalesEntry[];
  footfall: FootfallEntry[];
  callActivity: CallActivityEntry[];
  platformSales: PlatformSalesEntry[];
}

export function createSalesEntry(payload: CreateSalesEntryPayload): Promise<CreateSalesEntryResponse> {
  return apiFetch<CreateSalesEntryResponse>("/sales-entries", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function fetchMySalesEntries(): Promise<MySalesEntriesResponse> {
  return apiFetch<MySalesEntriesResponse>("/sales-entries/mine");
}
