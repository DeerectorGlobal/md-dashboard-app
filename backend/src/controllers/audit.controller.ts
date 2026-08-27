import { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";

const PRODUCT_CATEGORY_LABELS: Record<string, string> = {
  BED: "Bed",
  BATH: "Bath",
  HOME_SCENT: "Home Scent",
};

const auditQuerySchema = z
  .object({
    from: z.string().date(),
    to: z.string().date(),
    outletId: z.string().uuid().optional(),
    userId: z.string().uuid().optional(),
    limit: z.coerce.number().int().min(1).max(500).optional(),
  })
  .refine((r) => r.from <= r.to, { message: "from must not be after to" });

type AuditEntryType = "SALES" | "FOOTFALL" | "INVENTORY_MOVEMENT" | "CALL_ACTIVITY" | "PLATFORM_SALES";

interface AuditEntry {
  type: AuditEntryType;
  id: string;
  date: string;
  createdAt: string;
  outletId: string;
  outletName: string;
  submittedById: string;
  submittedByName: string;
  summary: string;
}

function formatNaira(amount: number): string {
  return `₦${amount.toLocaleString("en-NG", { maximumFractionDigits: 2 })}`;
}

export async function listAuditEntries(req: Request, res: Response) {
  const parsed = auditQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid query" });
  }
  const { from, to, outletId, userId, limit } = parsed.data;
  const take = limit ?? 200;

  const dateFilter = { date: { gte: new Date(from), lte: new Date(to) } };
  const commonWhere = {
    ...dateFilter,
    ...(outletId ? { outletId } : {}),
    ...(userId ? { submittedById: userId } : {}),
  };
  const personInclude = {
    outlet: { select: { id: true, name: true } },
    submittedBy: { select: { id: true, name: true } },
  } as const;

  const [sales, footfall, callActivity, platformSales, movements] = await Promise.all([
    prisma.salesEntry.findMany({ where: commonWhere, include: personInclude }),
    prisma.footfallEntry.findMany({ where: commonWhere, include: personInclude }),
    prisma.callActivity.findMany({ where: commonWhere, include: personInclude }),
    prisma.platformSales.findMany({ where: commonWhere, include: personInclude }),
    prisma.inventoryMovement.findMany({
      where: {
        ...dateFilter,
        ...(outletId ? { destinationOutletId: outletId } : {}),
        ...(userId ? { submittedById: userId } : {}),
      },
      include: {
        destinationOutlet: { select: { id: true, name: true } },
        submittedBy: { select: { id: true, name: true } },
      },
    }),
  ]);

  const entries: AuditEntry[] = [
    ...sales.map((e) => ({
      type: "SALES" as const,
      id: e.id,
      date: e.date.toISOString().slice(0, 10),
      createdAt: e.createdAt.toISOString(),
      outletId: e.outlet.id,
      outletName: e.outlet.name,
      submittedById: e.submittedBy.id,
      submittedByName: e.submittedBy.name,
      summary: `${e.orders} orders, ${formatNaira(e.totalAmount)} total`,
    })),
    ...footfall.map((e) => ({
      type: "FOOTFALL" as const,
      id: e.id,
      date: e.date.toISOString().slice(0, 10),
      createdAt: e.createdAt.toISOString(),
      outletId: e.outlet.id,
      outletName: e.outlet.name,
      submittedById: e.submittedBy.id,
      submittedByName: e.submittedBy.name,
      summary: `${e.totalWalkIns} walk-ins, ${e.totalBuyers} buyers`,
    })),
    ...callActivity.map((e) => ({
      type: "CALL_ACTIVITY" as const,
      id: e.id,
      date: e.date.toISOString().slice(0, 10),
      createdAt: e.createdAt.toISOString(),
      outletId: e.outlet.id,
      outletName: e.outlet.name,
      submittedById: e.submittedBy.id,
      submittedByName: e.submittedBy.name,
      summary: `${e.morningSuccess + e.noonSuccess + e.afternoonSuccess} of ${
        e.morningAttempt + e.noonAttempt + e.afternoonAttempt
      } calls successful`,
    })),
    ...platformSales.map((e) => ({
      type: "PLATFORM_SALES" as const,
      id: e.id,
      date: e.date.toISOString().slice(0, 10),
      createdAt: e.createdAt.toISOString(),
      outletId: e.outlet.id,
      outletName: e.outlet.name,
      submittedById: e.submittedBy.id,
      submittedByName: e.submittedBy.name,
      summary: `WA ${formatNaira(e.whatsappAmount)} / IG ${formatNaira(e.instagramAmount)} / Web ${formatNaira(e.websiteAmount)}`,
    })),
    ...movements.map((m) => ({
      type: "INVENTORY_MOVEMENT" as const,
      id: m.id,
      date: m.date.toISOString().slice(0, 10),
      createdAt: m.createdAt.toISOString(),
      outletId: m.destinationOutlet.id,
      outletName: m.destinationOutlet.name,
      submittedById: m.submittedBy.id,
      submittedByName: m.submittedBy.name,
      summary: `${m.quantity} × ${PRODUCT_CATEGORY_LABELS[m.category]} → ${m.destinationOutlet.name}`,
    })),
  ];

  entries.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  res.json({ from, to, entries: entries.slice(0, take), totalCount: entries.length });
}
