import { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";

const createSchema = z.object({
  date: z.string().date(),
  category: z.enum(["BED", "BATH", "HOME_SCENT"]),
  quantity: z.number().int().positive(),
  destinationOutletId: z.string().uuid(),
});

export async function createInventoryMovement(req: Request, res: Response) {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid input" });
  }
  const { date, category, quantity, destinationOutletId } = parsed.data;

  const destination = await prisma.outlet.findUnique({ where: { id: destinationOutletId } });
  if (!destination || destination.type !== "RETAIL") {
    return res.status(400).json({ error: "destinationOutletId must be a retail outlet" });
  }

  const movement = await prisma.inventoryMovement.create({
    data: {
      date: new Date(date),
      category,
      quantity,
      destinationOutletId,
      submittedById: req.user!.id,
    },
  });

  res.status(201).json({ movement });
}

export async function listMyInventoryMovements(req: Request, res: Response) {
  const movements = await prisma.inventoryMovement.findMany({
    where: { submittedById: req.user!.id },
    orderBy: { createdAt: "desc" },
    take: 50,
    include: { destinationOutlet: { select: { id: true, name: true } } },
  });

  res.json({ movements });
}
