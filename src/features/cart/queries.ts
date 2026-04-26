import "server-only"

import prisma from "@/clients/prisma.client"
import { stripPrices } from "@/features/items/queries"
import { canSeePrices } from "@/features/tenants/queries"
import { safeArray } from "@/utils/safety.utils"

export async function queryCart(tenantId: string, userId: string) {
  const cart = await prisma.cart.findUnique({
    include: {
      items: { include: { item: { select: { available: true } } }, orderBy: { addedAt: "asc" } },
    },
    where: { tenantId_userId: { tenantId, userId } },
  })
  return safeArray(
    cart?.items.map((item) => ({
      addedAt: item.addedAt.toISOString(),
      available: item.item.available,
      itemId: item.itemId,
      quantity: item.quantity,
    }))
  )
}

export async function queryCartWithItems(tenantId: string, userId: string) {
  const cart = await prisma.cart.findUnique({
    include: { items: { include: { item: true }, orderBy: { addedAt: "asc" } } },
    where: { tenantId_userId: { tenantId, userId } },
  })
  const showPrices = await canSeePrices()
  const items = safeArray(cart?.items).map((cartItem) =>
    showPrices ? cartItem : { ...cartItem, item: stripPrices(cartItem.item) }
  )
  return items
}
