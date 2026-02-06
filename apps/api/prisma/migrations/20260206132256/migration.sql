/*
  Warnings:

  - You are about to drop the column `cancelledAt` on the `Rental` table. All the data in the column will be lost.
  - You are about to drop the column `productId` on the `Rental` table. All the data in the column will be lost.
  - You are about to drop the column `quantity` on the `Rental` table. All the data in the column will be lost.
  - You are about to drop the column `rentalAmount` on the `Rental` table. All the data in the column will be lost.
  - You are about to drop the column `returnedAt` on the `Rental` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "Rental" DROP CONSTRAINT "Rental_productId_fkey";

-- DropIndex
DROP INDEX "Rental_productId_idx";

-- AlterTable
ALTER TABLE "Rental" DROP COLUMN "cancelledAt",
DROP COLUMN "productId",
DROP COLUMN "quantity",
DROP COLUMN "rentalAmount",
DROP COLUMN "returnedAt",
ADD COLUMN     "shippingAmount" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "RentalItem" (
    "id" TEXT NOT NULL,
    "rentalId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "itemAmount" INTEGER NOT NULL,
    "returnedAt" TIMESTAMP(3),
    "cancelledAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RentalItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "RentalItem_rentalId_idx" ON "RentalItem"("rentalId");

-- CreateIndex
CREATE INDEX "RentalItem_productId_idx" ON "RentalItem"("productId");

-- AddForeignKey
ALTER TABLE "RentalItem" ADD CONSTRAINT "RentalItem_rentalId_fkey" FOREIGN KEY ("rentalId") REFERENCES "Rental"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RentalItem" ADD CONSTRAINT "RentalItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
