-- Microservices migration — adapts existing FireExtinguisher/Customer tables

-- Add INSPECTOR role if Role enum exists
DO $$ BEGIN
  ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'INSPECTOR';
EXCEPTION WHEN undefined_object THEN
  CREATE TYPE "Role" AS ENUM ('ADMIN', 'INSPECTOR', 'USER');
END $$;

-- Create enums
DO $$ BEGIN
  CREATE TYPE "ExtinguisherStatus" AS ENUM ('ACTIVE', 'EXPIRED', 'UNDER_INSPECTION', 'MAINTENANCE_REQUIRED', 'SERVICED');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "InspectionStatus" AS ENUM ('SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- Fix Customer table — add auth columns if missing
ALTER TABLE "Customer" ADD COLUMN IF NOT EXISTS "firstName" TEXT;
ALTER TABLE "Customer" ADD COLUMN IF NOT EXISTS "lastName" TEXT;
ALTER TABLE "Customer" ADD COLUMN IF NOT EXISTS "password" TEXT;
ALTER TABLE "Customer" ADD COLUMN IF NOT EXISTS "role" "Role" DEFAULT 'USER';
ALTER TABLE "Customer" ADD COLUMN IF NOT EXISTS "refreshToken" TEXT;
ALTER TABLE "Customer" ADD COLUMN IF NOT EXISTS "resetToken" TEXT;
ALTER TABLE "Customer" ADD COLUMN IF NOT EXISTS "resetTokenExpiry" TIMESTAMP(3);

-- Migrate fullName to firstName/lastName if fullName exists
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='Customer' AND column_name='fullName') THEN
    UPDATE "Customer" SET "firstName" = split_part("fullName", ' ', 1), "lastName" = COALESCE(NULLIF(split_part("fullName", ' ', 2), ''), 'User') WHERE "firstName" IS NULL;
  END IF;
END $$;

UPDATE "Customer" SET "firstName" = 'User' WHERE "firstName" IS NULL;
UPDATE "Customer" SET "lastName" = 'Account' WHERE "lastName" IS NULL;
UPDATE "Customer" SET "password" = '$2b$10$placeholder_hash_change_me' WHERE "password" IS NULL;
UPDATE "Customer" SET "role" = 'USER' WHERE "role" IS NULL;

-- Fix FireExtinguisher table — add new columns
ALTER TABLE "FireExtinguisher" ADD COLUMN IF NOT EXISTS "location" TEXT NOT NULL DEFAULT 'Unknown';
ALTER TABLE "FireExtinguisher" ADD COLUMN IF NOT EXISTS "type" TEXT NOT NULL DEFAULT 'CO2';
ALTER TABLE "FireExtinguisher" ADD COLUMN IF NOT EXISTS "size" TEXT NOT NULL DEFAULT 'Standard';
ALTER TABLE "FireExtinguisher" ADD COLUMN IF NOT EXISTS "installation_date" TIMESTAMP(3);
ALTER TABLE "FireExtinguisher" ADD COLUMN IF NOT EXISTS "reminder_sent" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "FireExtinguisher" ADD COLUMN IF NOT EXISTS "police_notified" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "FireExtinguisher" ADD COLUMN IF NOT EXISTS "serial_number" TEXT;

UPDATE "FireExtinguisher" SET "serial_number" = "serialNumber" WHERE "serial_number" IS NULL;
UPDATE "FireExtinguisher" SET "installation_date" = "purchaseDate" WHERE "installation_date" IS NULL;

-- Rename FireExtinguisher to Extinguisher if needed
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'FireExtinguisher')
     AND NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'Extinguisher') THEN
    ALTER TABLE "FireExtinguisher" RENAME TO "Extinguisher";
  END IF;
END $$;

-- Rename columns on Extinguisher
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='Extinguisher' AND column_name='expiryDate') THEN
    ALTER TABLE "Extinguisher" RENAME COLUMN "expiryDate" TO "expiry_date";
  END IF;
END $$;

-- Add status enum column
ALTER TABLE "Extinguisher" ADD COLUMN IF NOT EXISTS "status_enum" "ExtinguisherStatus" NOT NULL DEFAULT 'ACTIVE';
UPDATE "Extinguisher" SET "status_enum" = CASE
  WHEN "status"::text = 'EXPIRED' THEN 'EXPIRED'::"ExtinguisherStatus"
  ELSE 'ACTIVE'::"ExtinguisherStatus"
END;
ALTER TABLE "Extinguisher" DROP COLUMN IF EXISTS "status";
ALTER TABLE "Extinguisher" RENAME COLUMN "status_enum" TO "status";

-- Drop old columns
ALTER TABLE "Extinguisher" DROP COLUMN IF EXISTS "serialNumber";
ALTER TABLE "Extinguisher" DROP COLUMN IF EXISTS "quantity";
ALTER TABLE "Extinguisher" DROP COLUMN IF EXISTS "purchaseDate";

-- Create Inspection table
CREATE TABLE IF NOT EXISTS "Inspection" (
    "id" SERIAL NOT NULL,
    "extinguisherId" INTEGER NOT NULL,
    "scheduledById" INTEGER NOT NULL,
    "inspectorId" INTEGER,
    "date" TIMESTAMP(3) NOT NULL,
    "time" TEXT NOT NULL,
    "status" "InspectionStatus" NOT NULL DEFAULT 'SCHEDULED',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Inspection_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "Maintenance" (
    "id" SERIAL NOT NULL,
    "extinguisherId" INTEGER NOT NULL,
    "inspectorId" INTEGER NOT NULL,
    "actionTaken" TEXT NOT NULL,
    "actionDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "conditionObserved" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Maintenance_pkey" PRIMARY KEY ("id")
);

-- Foreign keys
ALTER TABLE "Inspection" DROP CONSTRAINT IF EXISTS "Inspection_extinguisherId_fkey";
ALTER TABLE "Inspection" ADD CONSTRAINT "Inspection_extinguisherId_fkey"
  FOREIGN KEY ("extinguisherId") REFERENCES "Extinguisher"("id") ON DELETE CASCADE;

ALTER TABLE "Inspection" DROP CONSTRAINT IF EXISTS "Inspection_scheduledById_fkey";
ALTER TABLE "Inspection" ADD CONSTRAINT "Inspection_scheduledById_fkey"
  FOREIGN KEY ("scheduledById") REFERENCES "Customer"("id") ON DELETE RESTRICT;

ALTER TABLE "Inspection" DROP CONSTRAINT IF EXISTS "Inspection_inspectorId_fkey";
ALTER TABLE "Inspection" ADD CONSTRAINT "Inspection_inspectorId_fkey"
  FOREIGN KEY ("inspectorId") REFERENCES "Customer"("id") ON DELETE SET NULL;

ALTER TABLE "Maintenance" DROP CONSTRAINT IF EXISTS "Maintenance_extinguisherId_fkey";
ALTER TABLE "Maintenance" ADD CONSTRAINT "Maintenance_extinguisherId_fkey"
  FOREIGN KEY ("extinguisherId") REFERENCES "Extinguisher"("id") ON DELETE CASCADE;

ALTER TABLE "Maintenance" DROP CONSTRAINT IF EXISTS "Maintenance_inspectorId_fkey";
ALTER TABLE "Maintenance" ADD CONSTRAINT "Maintenance_inspectorId_fkey"
  FOREIGN KEY ("inspectorId") REFERENCES "Customer"("id") ON DELETE RESTRICT;

DROP TABLE IF EXISTS "Refill";
