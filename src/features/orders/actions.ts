"use server"

import "server-only"
import { getLocale } from "next-intl/server"
import { updateTag } from "next/cache"

import prisma from "@/clients/prisma.client"
import { TENANT_ROUTES } from "@/constants/routes.constants"
import { TAGS } from "@/constants/tag.constants"
import { requireTenantAdmin, requireTenantCustomer } from "@/features/access/dal"
import { OrderStatus, TenantMemberStatus } from "@/generated/prisma/client"
import { createActionError } from "@/utils/action.utils"
import { isValorized } from "@/utils/basic.utils"
import { safeArray, safeNumber } from "@/utils/safety.utils"
import { tenantRedirect } from "@/utils/tenant.utils"

export async function createOrderFromCart() {
  const { tenant, tenantMember, user } = await requireTenantCustomer()

  if (tenantMember?.status !== TenantMemberStatus.APPROVED) {
    return createActionError("Il tuo account non è ancora approvato")
  }

  try {
    await prisma.$transaction(async (tx) => {
      const cart = await tx.cart.findUnique({
        include: { items: { include: { item: true } } },
        where: { tenantId_userId: { tenantId: tenant.id, userId: user.id } },
      })

      const orderableItems = safeArray(
        cart?.items.filter(
          (i) => isValorized(i.item.effectivePrice) && i.item.available && i.quantity > 0
        )
      )

      if (orderableItems.length === 0) {
        return createActionError("Non ci sono articoli disponibili per l’ordine")
      }

      const total = orderableItems.reduce(
        (acc, i) => acc + (i.item.effectivePrice ?? 0) * i.quantity,
        0
      )

      await tx.order.create({
        data: {
          items: {
            create: orderableItems.map((cartItem) => ({
              itemId: cartItem.item.id,
              itemName: cartItem.item.name,
              quantity: cartItem.quantity,
              subtotal: safeNumber(cartItem.item.effectivePrice) * cartItem.quantity,
              unitPrice: safeNumber(cartItem.item.effectivePrice),
            })),
          },
          tenantId: tenant.id,
          total,
          userId: user.id,
        },
      })

      if (cart) {
        await tx.cartItem.deleteMany({ where: { cartId: cart.id } })
        await tx.cart.delete({ where: { id: cart.id } })
      }
    })
  } catch (error) {
    return createActionError(error)
  }

  updateTag(TAGS.TENANT_ORDERS(tenant.id))
  updateTag(TAGS.TENANT_USER_ORDERS(tenant.id, user.id))
  tenantRedirect({
    locale: await getLocale(),
    path: TENANT_ROUTES.CUSTOMER_ORDERS,
    slug: tenant.slug,
  })
}

const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  ACCEPTED: [OrderStatus.CLOSED, OrderStatus.REJECTED],
  CLOSED: [],
  OPEN: [OrderStatus.ACCEPTED, OrderStatus.REJECTED],
  REJECTED: [],
}

export async function updateOrderStatus(orderId: string, nextStatus: OrderStatus) {
  const { tenant } = await requireTenantAdmin()
  try {
    const order = await prisma.order.findUnique({
      select: { status: true, userId: true },
      where: { id: orderId, tenantId: tenant.id },
    })
    if (!order) {
      return createActionError("Ordine non trovato")
    }
    if (!ALLOWED_TRANSITIONS[order.status].includes(nextStatus)) {
      return createActionError("Transizione di stato non consentita")
    }
    await prisma.order.update({
      data: { status: nextStatus },
      where: { id: orderId, tenantId: tenant.id },
    })
    updateTag(TAGS.TENANT_ORDERS(tenant.id))
    updateTag(TAGS.TENANT_USER_ORDERS(tenant.id, order.userId))
    return { success: "Stato dell’ordine aggiornato" }
  } catch (error) {
    return createActionError(error)
  }
}
