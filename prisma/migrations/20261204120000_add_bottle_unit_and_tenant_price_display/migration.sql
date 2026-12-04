-- AlterEnum
ALTER TYPE "ItemQuantityUnit" ADD VALUE 'BOTTLE';

-- CreateEnum
CREATE TYPE "TenantPriceDisplay" AS ENUM ('PACKAGE', 'UNIT');

-- AlterTable
ALTER TABLE "Tenant" ADD COLUMN     "priceDisplay" "TenantPriceDisplay" NOT NULL DEFAULT 'PACKAGE';
