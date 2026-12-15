-- AlterTable: perluas Shipment untuk integrasi pengiriman JNE (Bab 6 bagian S).
ALTER TABLE "Shipment"
ADD COLUMN "provider" TEXT NOT NULL DEFAULT 'MANUAL',
ADD COLUMN "bookingId" TEXT,
ADD COLUMN "trackingId" TEXT,
ADD COLUMN "pickupType" TEXT NOT NULL DEFAULT 'DROP_OFF',
ADD COLUMN "weightGram" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "shippingCost" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "labelUrl" TEXT,
ADD COLUMN "bookable" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "bookedAt" TIMESTAMP(3),
ADD COLUMN "lastSyncAt" TIMESTAMP(3);
