import { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";

const createSchema = z.object({
  title: z.string().trim().min(1),
  description: z.string().trim().optional(),
  assignedToId: z.string().uuid(),
  dueDate: z.string().date().optional(),
});

const statusSchema = z.object({
  status: z.enum(["NOT_STARTED", "IN_PROGRESS", "BLOCKED", "DONE"]),
});

const taskInclude = {
  assignedTo: { select: { id: true, name: true, email: true } },
  createdBy: { select: { id: true, name: true } },
} as const;

export async function createTask(req: Request, res: Response) {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid input" });
  }
  const { title, description, assignedToId, dueDate } = parsed.data;

  const assignee = await prisma.user.findUnique({ where: { id: assignedToId } });
  if (!assignee || assignee.role === "MD") {
    return res.status(400).json({ error: "assignedToId must be a non-MD staff member" });
  }

  const task = await prisma.task.create({
    data: {
      title,
      description,
      assignedToId,
      createdById: req.user!.id,
      dueDate: dueDate ? new Date(dueDate) : undefined,
    },
    include: taskInclude,
  });

  res.status(201).json({ task });
}

export async function listAllTasks(_req: Request, res: Response) {
  const tasks = await prisma.task.findMany({
    orderBy: [{ status: "asc" }, { dueDate: "asc" }],
    include: taskInclude,
  });
  res.json({ tasks });
}

export async function listMyTasks(req: Request, res: Response) {
  const tasks = await prisma.task.findMany({
    where: { assignedToId: req.user!.id },
    orderBy: [{ status: "asc" }, { dueDate: "asc" }],
    include: taskInclude,
  });
  res.json({ tasks });
}

export async function updateTaskStatus(req: Request, res: Response) {
  const parsed = statusSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid status" });
  }

  const task = await prisma.task.findUnique({ where: { id: req.params.id } });
  if (!task) {
    return res.status(404).json({ error: "Task not found" });
  }
  if (task.assignedToId !== req.user!.id) {
    return res.status(403).json({ error: "Only the assignee can update this task's status" });
  }

  const updated = await prisma.task.update({
    where: { id: task.id },
    data: { status: parsed.data.status },
    include: taskInclude,
  });

  res.json({ task: updated });
}
