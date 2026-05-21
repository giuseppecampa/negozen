import "server-only"

import prisma from "@/clients/prisma.client"
import { stripPrices } from "@/features/items/queries"
import { normalizeItemForAttributes } from "@/features/items/utils"
import { canSeePrices, requireTenant } from "@/features/tenants/queries"

export async function queryCart(tenantId: string, userId: string) {
  const cart = await prisma.cart.findUnique({
    include: {
      items: {
        include: { item: { select: { available: true, quantityUnit: true } } },
        orderBy: { addedAt: "asc" },
      },
    },
    where: { tenantId_userId: { tenantId, userId } },
  })
  return (
    cart?.items.map((item) => ({
      addedAt: item.addedAt.toISOString(),
      available: item.item.available,
      itemId: item.itemId,
      quantity: item.quantity,
      quantityUnit: item.item.quantityUnit,
    })) ?? []
  )
}

export async function queryCartWithItems(tenantId: string, userId: string) {
  const cart = await prisma.cart.findUnique({
    include: { items: { include: { item: true }, orderBy: { addedAt: "asc" } } },
    where: { tenantId_userId: { tenantId, userId } },
  })
  const [tenant, showPrices] = await Promise.all([requireTenant(), canSeePrices()])
  const items = (cart?.items ?? []).map((cartItem) => {
    const normalized = normalizeItemForAttributes(cartItem.item, tenant.enabledAttributes)
    return { ...cartItem, item: showPrices ? normalized : stripPrices(normalized) }
  })
  return items
}
