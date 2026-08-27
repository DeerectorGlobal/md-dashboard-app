import { Router } from "express";
import { authRouter } from "./auth.routes";
import { outletsRouter } from "./outlets.routes";
import { salesEntriesRouter } from "./salesEntries.routes";
import { inventoryMovementsRouter } from "./inventoryMovements.routes";
import { tasksRouter } from "./tasks.routes";
import { usersRouter } from "./users.routes";
import { dashboardRouter } from "./dashboard.routes";
import { auditRouter } from "./audit.routes";

export const apiRouter = Router();

apiRouter.use("/auth", authRouter);
apiRouter.use("/outlets", outletsRouter);
apiRouter.use("/sales-entries", salesEntriesRouter);
apiRouter.use("/inventory-movements", inventoryMovementsRouter);
apiRouter.use("/tasks", tasksRouter);
apiRouter.use("/users", usersRouter);
apiRouter.use("/dashboard", dashboardRouter);
apiRouter.use("/audit", auditRouter);
