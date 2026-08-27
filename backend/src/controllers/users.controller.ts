import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "../lib/prisma";

const STAFF_ROLES = ["OUTLET_STAFF", "DISTRIBUTION_STAFF"] as const;

export async function listAssignableUsers(_req: Request, res: Response) {
  const users = await prisma.user.findMany({
    where: { role: { in: [...STAFF_ROLES] }, isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, email: true, role: true, outlet: { select: { id: true, name: true } } },
  });
  res.json({ users });
}

const staffSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  outletId: true,
  monthlyTarget: true,
  isActive: true,
  createdAt: true,
  outlet: { select: { id: true, name: true, type: true } },
} as const;

export async function listStaffUsers(_req: Request, res: Response) {
  const users = await prisma.user.findMany({
    where: { role: { in: [...STAFF_ROLES] } },
    orderBy: { name: "asc" },
    select: staffSelect,
  });
  res.json({ users });
}

const createStaffSchema = z.object({
  name: z.string().trim().min(1),
  email: z.string().trim().email(),
  password: z.string().min(8),
  role: z.enum(STAFF_ROLES),
  outletId: z.string().uuid().optional(),
  monthlyTarget: z.number().min(0).optional(),
});

export async function createStaffUser(req: Request, res: Response) {
  const parsed = createStaffSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid input" });
  }
  const { name, email, password, role, outletId, monthlyTarget } = parsed.data;

  if (outletId) {
    const outlet = await prisma.outlet.findUnique({ where: { id: outletId } });
    if (!outlet) {
      return res.status(400).json({ error: "outletId does not reference an existing outlet" });
    }
  }

  const passwordHash = await bcrypt.hash(password, 10);

  try {
    const user = await prisma.user.create({
      data: { name, email, passwordHash, role, outletId, monthlyTarget },
      select: staffSelect,
    });
    res.status(201).json({ user });
  } catch (err: any) {
    if (err?.code === "P2002") {
      return res.status(409).json({ error: "A user with this email already exists" });
    }
    throw err;
  }
}

const updateStaffSchema = z.object({
  name: z.string().trim().min(1).optional(),
  email: z.string().trim().email().optional(),
  password: z.string().min(8).optional(),
  role: z.enum(STAFF_ROLES).optional(),
  outletId: z.string().uuid().nullable().optional(),
  monthlyTarget: z.number().min(0).nullable().optional(),
});

export async function updateStaffUser(req: Request, res: Response) {
  const parsed = updateStaffSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid input" });
  }

  const target = await prisma.user.findUnique({ where: { id: req.params.id } });
  if (!target || !(STAFF_ROLES as readonly string[]).includes(target.role)) {
    return res.status(404).json({ error: "Staff user not found" });
  }

  if (parsed.data.outletId) {
    const outlet = await prisma.outlet.findUnique({ where: { id: parsed.data.outletId } });
    if (!outlet) {
      return res.status(400).json({ error: "outletId does not reference an existing outlet" });
    }
  }

  const { password, ...rest } = parsed.data;

  try {
    const user = await prisma.user.update({
      where: { id: target.id },
      data: {
        ...rest,
        ...(password ? { passwordHash: await bcrypt.hash(password, 10) } : {}),
      },
      select: staffSelect,
    });
    res.json({ user });
  } catch (err: any) {
    if (err?.code === "P2002") {
      return res.status(409).json({ error: "A user with this email already exists" });
    }
    throw err;
  }
}

const setActiveSchema = z.object({ isActive: z.boolean() });

export async function setUserActive(req: Request, res: Response) {
  const parsed = setActiveSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid input" });
  }

  const target = await prisma.user.findUnique({ where: { id: req.params.id } });
  if (!target || !(STAFF_ROLES as readonly string[]).includes(target.role)) {
    return res.status(404).json({ error: "Staff user not found" });
  }

  const user = await prisma.user.update({
    where: { id: target.id },
    data: { isActive: parsed.data.isActive },
    select: staffSelect,
  });
  res.json({ user });
}
