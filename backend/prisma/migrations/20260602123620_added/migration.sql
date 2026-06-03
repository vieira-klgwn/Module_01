-- AlterTable
ALTER TABLE "Extinguisher" ADD COLUMN     "policeNotified" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "reminderSent" BOOLEAN NOT NULL DEFAULT false;
