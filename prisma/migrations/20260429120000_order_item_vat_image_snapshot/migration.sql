-- AlterTable
ALTER TABLE "OrderItem" ADD COLUMN "vat" DOUBLE PRECISION,
ADD COLUMN "imageUrl" TEXT;

-- Snapshot da Item ancora collegati
UPDATE "OrderItem" oi
SET
  "vat" = i."vat",
  "imageUrl" = i."imageUrl"
FROM "Item" i
WHERE oi."itemId" = i."id";

-- subtotal diventa totale riga IVA inclusa (come in cassa / UI)
UPDATE "OrderItem"
SET "subtotal" = "unitPrice" * quantity * (1 + COALESCE("vat", 0) / 100.0);

-- totali ordine = somma subtotal riga
UPDATE "Order" o
SET "total" = sub.sum_sub
FROM (
  SELECT "orderId", SUM("subtotal") AS sum_sub
  FROM "OrderItem"
  GROUP BY "orderId"
) sub
WHERE o.id = sub."orderId";
