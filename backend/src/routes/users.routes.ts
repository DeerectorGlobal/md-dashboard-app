import { Router } from "express";
import {
  createStaffUser,
  listAssignableUsers,
  listStaffUsers,
  setUserActive,
  updateStaffUser,
} from "../controllers/users.controller";
import { requireAuth, requireRole } from "../middleware/auth";

export const usersRouter = Router();

usersRouter.get("/", requireAuth, requireRole("MD"), listAssignableUsers);
usersRouter.get("/staff", requireAuth, requireRole("ADMIN"), listStaffUsers);
usersRouter.post("/", requireAuth, requireRole("ADMIN"), createStaffUser);
usersRouter.patch("/:id", requireAuth, requireRole("ADMIN"), updateStaffUser);
usersRouter.patch("/:id/active", requireAuth, requireRole("ADMIN"), setUserActive);
