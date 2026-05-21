"use server"

import "server-only"
import { getLocale, getTranslations } from "next-intl/server"
import { revalidatePath } from "next/cache"

import prisma from "@/clients/prisma.client"
import { TENANT_ROUTES } from "@/constants/routes.constants"
import { requireUser } from "@/features/access/dal"
import { sanitizeCartItemQuantity } from "@/features/cart/utils"
import { normalizeItemForAttributes } from "@/features/items/utils"
import { requireTenant } from "@/features/tenants/queries"
import { tenantRedirect } from "@/features/tenants/utils"
import { createActionError, parseValues } from "@/utils/action.utils"

import { queryCart } from "./queries"
import { CartItemQuantityOutput, serverCartItemQuantitySchema } from "./schema"

export async function setCartItemQuantity(values: CartItemQuantityOutput) {
  const parsed = await parseValues(serverCartItemQuantitySchema, values)
  if (parsed.error) return parsed.error

  const [tenant, user] = await Promise.all([requireTenant(), requireUser()])

  try {
    const { itemId, quantity } = parsed.data

    if (quantity === 0) {
      const cart = await prisma.cart.findUnique({
        select: { id: true },
        where: { tenantId_userId: { tenantId: tenant.id, userId: user.id } },
      })
      if (cart) {
        await prisma.cartItem.deleteMany({ where: { cartId: cart.id, itemId } })
      }
    } else {
      const rawItem = await prisma.item.findFirst({
        where: { id: itemId, tenantId: tenant.id },
      })
      if (!rawItem) {
        const t = await getTranslations("actions.cart")
        return createActionError(t("itemNotFound"))
      }
      const item = normalizeItemForAttributes(rawItem, tenant.enabledAttributes)
      const sanitizedQuantity = sanitizeCartItemQuantity(item, quantity)
      await prisma.$transaction(async (tx) => {
        const cart = await tx.cart.upsert({
          create: { tenantId: tenant.id, userId: user.id },
          update: {},
          where: { tenantId_userId: { tenantId: tenant.id, userId: user.id } },
        })
        await tx.cartItem.upsert({
          create: { cartId: cart.id, itemId, quantity: sanitizedQuantity },
          update: { quantity: sanitizedQuantity },
          where: { cartId_itemId: { cartId: cart.id, itemId } },
        })
      })
    }
  } catch (error) {
    return createActionError(error)
  }

  return { items: await queryCart(tenant.id, user.id) }
}

export async function resetCartFromOrder(orderId: string) {
  const [tenant, user] = await Promise.all([requireTenant(), requireUser()])

  try {
    const order = await prisma.order.findFirst({
      include: { items: true },
      where: { id: orderId, tenantId: tenant.id, userId: user.id },
    })
    if (!order) {
      const t = await getTranslations("actions.cart")
      return createActionError(t("orderNotFound"))
    }

    const orderItemIds = order.items.map((i) => i.itemId).filter((id): id is string => id !== null)
    const existingItems = await prisma.item.findMany({
      select: { id: true },
      where: { id: { in: orderItemIds }, tenantId: tenant.id },
    })
    const existingIds = new Set(existingItems.map((i) => i.id))
    const itemsToAdd = order.items.flatMap((i) =>
      i.itemId && existingIds.has(i.itemId) ? [{ itemId: i.itemId, quantity: i.quantity }] : []
    )

    if (itemsToAdd.length === 0) {
      const t = await getTranslations("actions.cart")
      return createActionError(t("noItemsAvailable"))
    }

    await prisma.$transaction(async (tx) => {
      const cart = await tx.cart.upsert({
        create: { tenantId: tenant.id, userId: user.id },
        update: {},
        where: { tenantId_userId: { tenantId: tenant.id, userId: user.id } },
      })
      await tx.cartItem.deleteMany({ where: { cartId: cart.id } })
      await tx.cartItem.createMany({
        data: itemsToAdd.map((i) => ({ cartId: cart.id, ...i })),
      })
    })
  } catch (error) {
    return createActionError(error)
  }

  revalidatePath(`/${tenant.slug}`, "layout")
  tenantRedirect({
    locale: await getLocale(),
    path: TENANT_ROUTES.USER_CART,
    slug: tenant.slug,
  })
}
