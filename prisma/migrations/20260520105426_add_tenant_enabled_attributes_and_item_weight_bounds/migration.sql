-- AlterTable
ALTER TABLE "Item" ADD COLUMN     "maxOrderWeight" DOUBLE PRECISION,
ADD COLUMN     "minOrderWeight" DOUBLE PRECISION;

-- AlterTable
ALTER TABLE "Tenant" ADD COLUMN     "enabledAttributes" TEXT[] DEFAULT ARRAY[]::TEXT[];
