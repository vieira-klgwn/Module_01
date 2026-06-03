-- Add MISSED status to InspectionStatus enum
ALTER TYPE "InspectionStatus" ADD VALUE IF NOT EXISTS 'MISSED';
