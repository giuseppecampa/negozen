-- CreateEnum
CREATE TYPE "ItemQuantityUnit" AS ENUM ('PIECE', 'KG');

-- AlterTable
ALTER TABLE "CartItem" ALTER COLUMN "quantity" SET DATA TYPE DOUBLE PRECISION;

-- AlterTable
ALTER TABLE "Item" ADD COLUMN     "quantityUnit" "ItemQuantityUnit" NOT NULL DEFAULT 'PIECE';

-- AlterTable
ALTER TABLE "OrderItem" ADD COLUMN     "quantityUnit" "ItemQuantityUnit" NOT NULL DEFAULT 'PIECE',
ALTER COLUMN "quantity" SET DATA TYPE DOUBLE PRECISION;
