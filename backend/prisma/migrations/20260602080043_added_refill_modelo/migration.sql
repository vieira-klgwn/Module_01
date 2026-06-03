-- CreateTable
CREATE TABLE "Refill" (
    "id" SERIAL NOT NULL,
    "refill_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiryDate" TIMESTAMP(3) NOT NULL,
    "price" DOUBLE PRECISION NOT NULL,
    "extinguisherId" INTEGER NOT NULL,

    CONSTRAINT "Refill_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Refill" ADD CONSTRAINT "Refill_extinguisherId_fkey" FOREIGN KEY ("extinguisherId") REFERENCES "Extinguisher"("id") ON DELETE CASCADE ON UPDATE CASCADE;
