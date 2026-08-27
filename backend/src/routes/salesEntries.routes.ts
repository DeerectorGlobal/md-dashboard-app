import { Router } from "express";
import { createSalesEntry, listMySalesEntries } from "../controllers/salesEntries.controller";
import { requireAuth, requireRole } from "../middleware/auth";

export const salesEntriesRouter = Router();

salesEntriesRouter.post("/", requireAuth, requireRole("OUTLET_STAFF"), createSalesEntry);
salesEntriesRouter.get("/mine", requireAuth, requireRole("OUTLET_STAFF"), listMySalesEntries);
