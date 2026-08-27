import { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";

const rangeSchema = z
  .object({
    from: z.string().date(),
    to: z.string().date(),
  })
  .refine((r) => r.from <= r.to, { message: "from must not be after to" });

function daysBetweenInclusive(from: string, to: string): number {
  const ms = new Date(to).getTime() - new Date(from).getTime();
  return Math.round(ms / 86_400_000) + 1;
}

export async function salesSummary(req: Request, res: Response) {
  const parsed = rangeSchema.safeParse(req.query);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid range" });
  }
  const { from, to } = parsed.data;

  const entries = await prisma.salesEntry.findMany({
    where: { date: { gte: new Date(from), lte: new Date(to) } },
    include: {
      outlet: { select: { id: true, name: true, type: true } },
      submittedBy: { select: { id: true, name: true, monthlyTarget: true } },
    },
  });

  let companyTotal = 0;
  let totalOrders = 0;

  const byOutlet = new Map<
    string,
    { outletId: string; outletName: string; outletType: string; totalAmount: number; orders: number; entryCount: number }
  >();

  const byDigitalAssociate = new Map<
    string,
    { userId: string; name: string; totalAmount: number; orders: number; target: number | null }
  >();

  const days = daysBetweenInclusive(from, to);

  for (const entry of entries) {
    companyTotal += entry.totalAmount;
    totalOrders += entry.orders;

    const outletKey = entry.outletId;
    const existing = byOutlet.get(outletKey) ?? {
      outletId: entry.outlet.id,
      outletName: entry.outlet.name,
      outletType: entry.outlet.type,
      totalAmount: 0,
      orders: 0,
      entryCount: 0,
    };
    existing.totalAmount += entry.totalAmount;
    existing.orders += entry.orders;
    existing.entryCount += 1;
    byOutlet.set(outletKey, existing);

    if (entry.outlet.type === "DIGITAL") {
      const personKey = entry.submittedById;
      const personExisting = byDigitalAssociate.get(personKey) ?? {
        userId: entry.submittedBy.id,
        name: entry.submittedBy.name,
        totalAmount: 0,
        orders: 0,
        target: entry.submittedBy.monthlyTarget ? (entry.submittedBy.monthlyTarget / 28) * days : null,
      };
      personExisting.totalAmount += entry.totalAmount;
      personExisting.orders += entry.orders;
      byDigitalAssociate.set(personKey, personExisting);
    }
  }

  res.json({
    from,
    to,
    companyTotal,
    totalOrders,
    byOutlet: Array.from(byOutlet.values()).sort((a, b) => b.totalAmount - a.totalAmount),
    byDigitalAssociate: Array.from(byDigitalAssociate.values()).sort((a, b) => b.totalAmount - a.totalAmount),
  });
}

export async function inventorySummary(req: Request, res: Response) {
  const parsed = rangeSchema.safeParse(req.query);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid range" });
  }
  const { from, to } = parsed.data;

  const movements = await prisma.inventoryMovement.findMany({
    where: { date: { gte: new Date(from), lte: new Date(to) } },
    include: { destinationOutlet: { select: { id: true, name: true } } },
  });

  let totalQuantity = 0;
  const byCategory = new Map<string, number>();
  const byDestination = new Map<string, { outletId: string; outletName: string; quantity: number }>();

  for (const m of movements) {
    totalQuantity += m.quantity;
    byCategory.set(m.category, (byCategory.get(m.category) ?? 0) + m.quantity);

    const existing = byDestination.get(m.destinationOutletId) ?? {
      outletId: m.destinationOutlet.id,
      outletName: m.destinationOutlet.name,
      quantity: 0,
    };
    existing.quantity += m.quantity;
    byDestination.set(m.destinationOutletId, existing);
  }

  res.json({
    from,
    to,
    totalQuantity,
    byCategory: Array.from(byCategory.entries()).map(([category, quantity]) => ({ category, quantity })),
    byDestination: Array.from(byDestination.values()).sort((a, b) => b.quantity - a.quantity),
  });
}
