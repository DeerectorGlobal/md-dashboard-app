-- CreateEnum
CREATE TYPE "Role" AS ENUM ('MD', 'OUTLET_STAFF', 'DISTRIBUTION_STAFF');

-- CreateEnum
CREATE TYPE "OutletType" AS ENUM ('RETAIL', 'DIGITAL', 'DISTRIBUTION');

-- CreateTable
CREATE TABLE "Outlet" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "OutletType" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Outlet_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "Role" NOT NULL,
    "outletId" TEXT,
    "monthlyTarget" DOUBLE PRECISION,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SalesEntry" (
    "id" TEXT NOT NULL,
    "outletId" TEXT NOT NULL,
    "submittedById" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "orders" INTEGER NOT NULL,
    "totalAmount" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SalesEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FootfallEntry" (
    "id" TEXT NOT NULL,
    "outletId" TEXT NOT NULL,
    "submittedById" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "totalWalkIns" INTEGER NOT NULL,
    "totalBuyers" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FootfallEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FootfallVisitor" (
    "id" TEXT NOT NULL,
    "footfallEntryId" TEXT NOT NULL,
    "name" TEXT,
    "phone" TEXT,
    "email" TEXT,
    "address" TEXT,
    "company" TEXT,

    CONSTRAINT "FootfallVisitor_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Outlet_name_key" ON "Outlet"("name");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "SalesEntry_outletId_submittedById_date_key" ON "SalesEntry"("outletId", "submittedById", "date");

-- CreateIndex
CREATE UNIQUE INDEX "FootfallEntry_outletId_submittedById_date_key" ON "FootfallEntry"("outletId", "submittedById", "date");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_outletId_fkey" FOREIGN KEY ("outletId") REFERENCES "Outlet"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SalesEntry" ADD CONSTRAINT "SalesEntry_outletId_fkey" FOREIGN KEY ("outletId") REFERENCES "Outlet"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SalesEntry" ADD CONSTRAINT "SalesEntry_submittedById_fkey" FOREIGN KEY ("submittedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FootfallEntry" ADD CONSTRAINT "FootfallEntry_outletId_fkey" FOREIGN KEY ("outletId") REFERENCES "Outlet"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FootfallEntry" ADD CONSTRAINT "FootfallEntry_submittedById_fkey" FOREIGN KEY ("submittedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FootfallVisitor" ADD CONSTRAINT "FootfallVisitor_footfallEntryId_fkey" FOREIGN KEY ("footfallEntryId") REFERENCES "FootfallEntry"("id") ON DELETE CASCADE ON UPDATE CASCADE;
