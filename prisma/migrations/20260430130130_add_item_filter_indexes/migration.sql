-- CreateIndex
CREATE INDEX "Item_tenantId_available_idx" ON "Item"("tenantId", "available");

-- CreateIndex
CREATE INDEX "Item_tenantId_discount_idx" ON "Item"("tenantId", "discount");
