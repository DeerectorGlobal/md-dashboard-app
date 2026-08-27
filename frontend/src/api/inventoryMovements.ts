import { apiFetch } from "./client";
import { InventoryMovement, ProductCategory } from "../types";

interface CreateInventoryMovementPayload {
  date: string;
  category: ProductCategory;
  quantity: number;
  destinationOutletId: string;
}

export function createInventoryMovement(
  payload: CreateInventoryMovementPayload,
): Promise<{ movement: InventoryMovement }> {
  return apiFetch<{ movement: InventoryMovement }>("/inventory-movements", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function fetchMyInventoryMovements(): Promise<{ movements: InventoryMovement[] }> {
  return apiFetch<{ movements: InventoryMovement[] }>("/inventory-movements/mine");
}
