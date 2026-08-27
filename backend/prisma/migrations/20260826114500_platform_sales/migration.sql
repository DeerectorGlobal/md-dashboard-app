-- CreateTable
CREATE TABLE "PlatformSales" (
    "id" TEXT NOT NULL,
    "outletId" TEXT NOT NULL,
    "submittedById" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "whatsappAmount" DOUBLE PRECISION NOT NULL,
    "instagramAmount" DOUBLE PRECISION NOT NULL,
    "websiteAmount" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PlatformSales_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PlatformSales_outletId_submittedById_date_key" ON "PlatformSales"("outletId", "submittedById", "date");

-- AddForeignKey
ALTER TABLE "PlatformSales" ADD CONSTRAINT "PlatformSales_outletId_fkey" FOREIGN KEY ("outletId") REFERENCES "Outlet"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlatformSales" ADD CONSTRAINT "PlatformSales_submittedById_fkey" FOREIGN KEY ("submittedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
