import { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";

const visitorSchema = z.object({
  name: z.string().trim().optional(),
  phone: z.string().trim().optional(),
  email: z.string().trim().optional(),
  address: z.string().trim().optional(),
  company: z.string().trim().optional(),
});

const footfallSchema = z
  .object({
    totalWalkIns: z.number().int().min(0),
    totalBuyers: z.number().int().min(0),
    visitors: z.array(visitorSchema).max(50).optional(),
  })
  .refine((f) => f.totalBuyers <= f.totalWalkIns, {
    message: "totalBuyers cannot exceed totalWalkIns",
    path: ["totalBuyers"],
  });

const callActivitySchema = z.object({
  morningAttempt: z.number().int().min(0),
  morningSuccess: z.number().int().min(0),
  noonAttempt: z.number().int().min(0),
  noonSuccess: z.number().int().min(0),
  afternoonAttempt: z.number().int().min(0),
  afternoonSuccess: z.number().int().min(0),
});

const platformSalesSchema = z.object({
  whatsappAmount: z.number().min(0),
  instagramAmount: z.number().min(0),
  websiteAmount: z.number().min(0),
});

const createSchema = z
  .object({
    date: z.string().date(),
    orders: z.number().int().min(0),
    totalAmount: z.number().min(0),
    footfall: footfallSchema.optional(),
    callActivity: callActivitySchema.optional(),
    platformSales: platformSalesSchema.optional(),
  })
  .refine(
    (data) => {
      if (!data.platformSales) return true;
      const sum =
        data.platformSales.whatsappAmount + data.platformSales.instagramAmount + data.platformSales.websiteAmount;
      return Math.abs(sum - data.totalAmount) < 0.01;
    },
    { message: "Platform sales breakdown must add up to the total sales amount", path: ["platformSales"] },
  );

function isBlankVisitor(v: z.infer<typeof visitorSchema>): boolean {
  return !v.name && !v.phone && !v.email && !v.address && !v.company;
}

export async function createSalesEntry(req: Request, res: Response) {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid input" });
  }
  const { date, orders, totalAmount, footfall, callActivity, platformSales } = parsed.data;

  const user = await prisma.user.findUniqueOrThrow({
    where: { id: req.user!.id },
    include: { outlet: true },
  });

  if (!user.outlet) {
    return res.status(400).json({ error: "Your account is not tied to an outlet" });
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const salesEntry = await tx.salesEntry.create({
        data: {
          outletId: user.outlet!.id,
          submittedById: user.id,
          date: new Date(date),
          orders,
          totalAmount,
        },
      });

      let footfallEntry = null;
      if (user.outlet!.type === "RETAIL" && footfall) {
        const visitors = (footfall.visitors ?? []).filter((v) => !isBlankVisitor(v));
        footfallEntry = await tx.footfallEntry.create({
          data: {
            outletId: user.outlet!.id,
            submittedById: user.id,
            date: new Date(date),
            totalWalkIns: footfall.totalWalkIns,
            totalBuyers: footfall.totalBuyers,
            visitors: { create: visitors },
          },
          include: { visitors: true },
        });
      }

      let callActivityEntry = null;
      if (user.outlet!.type === "DIGITAL" && callActivity) {
        callActivityEntry = await tx.callActivity.create({
          data: {
            outletId: user.outlet!.id,
            submittedById: user.id,
            date: new Date(date),
            ...callActivity,
          },
        });
      }

      let platformSalesEntry = null;
      if (user.outlet!.type === "DIGITAL" && platformSales) {
        platformSalesEntry = await tx.platformSales.create({
          data: {
            outletId: user.outlet!.id,
            submittedById: user.id,
            date: new Date(date),
            ...platformSales,
          },
        });
      }

      return { salesEntry, footfallEntry, callActivityEntry, platformSalesEntry };
    });

    res.status(201).json(result);
  } catch (err: any) {
    if (err?.code === "P2002") {
      return res.status(409).json({ error: "An entry for this date has already been submitted" });
    }
    throw err;
  }
}

export async function listMySalesEntries(req: Request, res: Response) {
  const entries = await prisma.salesEntry.findMany({
    where: { submittedById: req.user!.id },
    orderBy: { date: "desc" },
    take: 30,
  });

  const footfall = await prisma.footfallEntry.findMany({
    where: { submittedById: req.user!.id },
    orderBy: { date: "desc" },
    take: 30,
    include: { visitors: true },
  });

  const callActivity = await prisma.callActivity.findMany({
    where: { submittedById: req.user!.id },
    orderBy: { date: "desc" },
    take: 30,
  });

  const platformSales = await prisma.platformSales.findMany({
    where: { submittedById: req.user!.id },
    orderBy: { date: "desc" },
    take: 30,
  });

  res.json({ entries, footfall, callActivity, platformSales });
}
