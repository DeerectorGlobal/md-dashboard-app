-- CreateTable
CREATE TABLE "CallActivity" (
    "id" TEXT NOT NULL,
    "outletId" TEXT NOT NULL,
    "submittedById" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "morningAttempt" INTEGER NOT NULL,
    "morningSuccess" INTEGER NOT NULL,
    "noonAttempt" INTEGER NOT NULL,
    "noonSuccess" INTEGER NOT NULL,
    "afternoonAttempt" INTEGER NOT NULL,
    "afternoonSuccess" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CallActivity_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CallActivity_outletId_submittedById_date_key" ON "CallActivity"("outletId", "submittedById", "date");

-- AddForeignKey
ALTER TABLE "CallActivity" ADD CONSTRAINT "CallActivity_outletId_fkey" FOREIGN KEY ("outletId") REFERENCES "Outlet"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CallActivity" ADD CONSTRAINT "CallActivity_submittedById_fkey" FOREIGN KEY ("submittedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
