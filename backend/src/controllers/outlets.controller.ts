import { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";

const outletSelect = { id: true, name: true, type: true, isActive: true } as const;

export async function listOutlets(req: Request, res: Response) {
  const includeInactive = req.query.includeInactive === "true";
  const outlets = await prisma.outlet.findMany({
    where: includeInactive ? {} : { isActive: true },
    orderBy: { name: "asc" },
    select: outletSelect,
  });
  res.json({ outlets });
}

const createOutletSchema = z.object({
  name: z.string().trim().min(1),
  type: z.enum(["RETAIL", "DIGITAL", "DISTRIBUTION"]),
});

export async function createOutlet(req: Request, res: Response) {
  const parsed = createOutletSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid input" });
  }

  try {
    const outlet = await prisma.outlet.create({ data: parsed.data, select: outletSelect });
    res.status(201).json({ outlet });
  } catch (err: any) {
    if (err?.code === "P2002") {
      return res.status(409).json({ error: "An outlet with this name already exists" });
    }
    throw err;
  }
}

const renameOutletSchema = z.object({ name: z.string().trim().min(1) });

export async function renameOutlet(req: Request, res: Response) {
  const parsed = renameOutletSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid input" });
  }

  const existing = await prisma.outlet.findUnique({ where: { id: req.params.id } });
  if (!existing) {
    return res.status(404).json({ error: "Outlet not found" });
  }

  try {
    const outlet = await prisma.outlet.update({
      where: { id: existing.id },
      data: { name: parsed.data.name },
      select: outletSelect,
    });
    res.json({ outlet });
  } catch (err: any) {
    if (err?.code === "P2002") {
      return res.status(409).json({ error: "An outlet with this name already exists" });
    }
    throw err;
  }
}

const setOutletActiveSchema = z.object({ isActive: z.boolean() });

export async function setOutletActive(req: Request, res: Response) {
  const parsed = setOutletActiveSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid input" });
  }

  const existing = await prisma.outlet.findUnique({ where: { id: req.params.id } });
  if (!existing) {
    return res.status(404).json({ error: "Outlet not found" });
  }

  const outlet = await prisma.outlet.update({
    where: { id: existing.id },
    data: { isActive: parsed.data.isActive },
    select: outletSelect,
  });
  res.json({ outlet });
}
