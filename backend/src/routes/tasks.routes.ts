import { Router } from "express";
import { createTask, listAllTasks, listMyTasks, updateTaskStatus } from "../controllers/tasks.controller";
import { requireAuth, requireRole } from "../middleware/auth";

export const tasksRouter = Router();

tasksRouter.post("/", requireAuth, requireRole("MD"), createTask);
tasksRouter.get("/", requireAuth, requireRole("MD"), listAllTasks);
tasksRouter.get("/mine", requireAuth, requireRole("OUTLET_STAFF", "DISTRIBUTION_STAFF"), listMyTasks);
tasksRouter.patch(
  "/:id/status",
  requireAuth,
  requireRole("OUTLET_STAFF", "DISTRIBUTION_STAFF"),
  updateTaskStatus,
);
