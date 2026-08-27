import { Router } from "express";
import { createInventoryMovement, listMyInventoryMovements } from "../controllers/inventoryMovements.controller";
import { requireAuth, requireRole } from "../middleware/auth";

export const inventoryMovementsRouter = Router();

inventoryMovementsRouter.post("/", requireAuth, requireRole("DISTRIBUTION_STAFF"), createInventoryMovement);
inventoryMovementsRouter.get("/mine", requireAuth, requireRole("DISTRIBUTION_STAFF"), listMyInventoryMovements);
