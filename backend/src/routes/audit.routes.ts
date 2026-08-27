import { Router } from "express";
import { listAuditEntries } from "../controllers/audit.controller";
import { requireAuth, requireRole } from "../middleware/auth";

export const auditRouter = Router();

auditRouter.get("/", requireAuth, requireRole("ADMIN"), listAuditEntries);
