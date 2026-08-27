import { Router } from "express";
import { inventorySummary, salesSummary } from "../controllers/dashboard.controller";
import { requireAuth, requireRole } from "../middleware/auth";

export const dashboardRouter = Router();

dashboardRouter.get("/sales", requireAuth, requireRole("MD"), salesSummary);
dashboardRouter.get("/inventory", requireAuth, requireRole("MD"), inventorySummary);
