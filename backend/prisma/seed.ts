import { PrismaClient, OutletType, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const RETAIL_OUTLETS = ["Ikoyi", "Ikota", "Admiralty", "Airport", "Port Harcourt", "Benin", "Abuja"];

const DIGITAL_MONTHLY_TARGET = 40_000_000;
const DEMO_PASSWORD = "password123";

async function main() {
  for (const name of RETAIL_OUTLETS) {
    await prisma.outlet.upsert({
      where: { name },
      update: {},
      create: { name, type: OutletType.RETAIL },
    });
  }

  const digital = await prisma.outlet.upsert({
    where: { name: "Digital" },
    update: {},
    create: { name: "Digital", type: OutletType.DIGITAL },
  });

  const distribution = await prisma.outlet.upsert({
    where: { name: "Distribution Store" },
    update: {},
    create: { name: "Distribution Store", type: OutletType.DISTRIBUTION },
  });

  const ikoyi = await prisma.outlet.findUniqueOrThrow({ where: { name: "Ikoyi" } });

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  await prisma.user.upsert({
    where: { email: "md@example.com" },
    update: {},
    create: {
      name: "Managing Director",
      email: "md@example.com",
      passwordHash,
      role: Role.MD,
    },
  });

  await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      name: "System Admin",
      email: "admin@example.com",
      passwordHash,
      role: Role.ADMIN,
    },
  });

  await prisma.user.upsert({
    where: { email: "ikoyi.staff@example.com" },
    update: {},
    create: {
      name: "Ikoyi Outlet Staff",
      email: "ikoyi.staff@example.com",
      passwordHash,
      role: Role.OUTLET_STAFF,
      outletId: ikoyi.id,
    },
  });

  await prisma.user.upsert({
    where: { email: "cs1.digital@example.com" },
    update: {},
    create: {
      name: "Chidinma Okafor",
      email: "cs1.digital@example.com",
      passwordHash,
      role: Role.OUTLET_STAFF,
      outletId: digital.id,
      monthlyTarget: DIGITAL_MONTHLY_TARGET,
    },
  });

  await prisma.user.upsert({
    where: { email: "cs2.digital@example.com" },
    update: {},
    create: {
      name: "Bayo Adeyemi",
      email: "cs2.digital@example.com",
      passwordHash,
      role: Role.OUTLET_STAFF,
      outletId: digital.id,
      monthlyTarget: DIGITAL_MONTHLY_TARGET,
    },
  });

  await prisma.user.upsert({
    where: { email: "distribution.staff@example.com" },
    update: {},
    create: {
      name: "Distribution Store Staff",
      email: "distribution.staff@example.com",
      passwordHash,
      role: Role.DISTRIBUTION_STAFF,
      outletId: distribution.id,
    },
  });

  console.log("Seed complete. Demo login password for all users:", DEMO_PASSWORD);
  console.log("  MD:                    md@example.com");
  console.log("  Admin:                 admin@example.com");
  console.log("  Retail outlet staff:   ikoyi.staff@example.com");
  console.log("  Digital CS Associate:  cs1.digital@example.com");
  console.log("  Digital CS Associate:  cs2.digital@example.com");
  console.log("  Distribution staff:    distribution.staff@example.com");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
