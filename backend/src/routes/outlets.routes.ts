import { Router } from "express";
import { createOutlet, listOutlets, renameOutlet, setOutletActive } from "../controllers/outlets.controller";
import { requireAuth, requireRole } from "../middleware/auth";

export const outletsRouter = Router();

outletsRouter.get("/", requireAuth, listOutlets);
outletsRouter.post("/", requireAuth, requireRole("ADMIN"), createOutlet);
outletsRouter.patch("/:id", requireAuth, requireRole("ADMIN"), renameOutlet);
outletsRouter.patch("/:id/active", requireAuth, requireRole("ADMIN"), setOutletActive);
