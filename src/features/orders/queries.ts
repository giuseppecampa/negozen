import "server-only"
import { cacheTag } from "next/cache"

import prisma from "@/clients/prisma.client"
import { TAGS } from "@/constants/tag.constants"
import { requireTenantAdmin } from "@/features/access/dal"
import { OrderStatus, Prisma, Tenant } from "@/generated/prisma/client"

const STATUS_PRIORITY: Record<OrderStatus, number> = {
  [OrderStatus.ACCEPTED]: 1,
  [OrderStatus.CLOSED]: 3,
  [OrderStatus.OPEN]: 0,
  [OrderStatus.REJECTED]: 2,
}

async function cachedOrders(tenant: Tenant) {
  "use cache"
  cacheTag(TAGS.TENANT_ORDERS(tenant.id))

  const orders = await prisma.order.findMany({
    include: {
      items: {
        include: { item: { select: { imageUrl: true } } },
        orderBy: { itemName: Prisma.SortOrder.asc },
      },
      user: {
        select: { businessName: true, id: true, name: true, phoneNumber: true, surname: true },
      },
    },
    where: { tenantId: tenant.id },
  })

  return orders
    .map((order) => ({
      createdAt: order.createdAt,
      customer: {
        businessName: order.user.businessName,
        id: order.user.id,
        name: order.user.name,
        phoneNumber: order.user.phoneNumber,
        surname: order.user.surname,
      },
      id: order.id,
      items: order.items,
      status: order.status,
      total: order.total,
    }))
    .sort((a, b) => {
      const byStatus = STATUS_PRIORITY[a.status] - STATUS_PRIORITY[b.status]
      if (byStatus !== 0) return byStatus
      return b.createdAt.getTime() - a.createdAt.getTime()
    })
}

export async function queryOrders() {
  const { tenant } = await requireTenantAdmin()
  return cachedOrders(tenant)
}

// TODO: fare la cached e rivedere i parametri
export async function queryCustomerOrders(tenantId: string, userId: string) {
  "use cache"
  cacheTag(TAGS.TENANT_CUSTOMER_ORDERS(tenantId, userId))
  return await prisma.order.findMany({
    include: { items: { orderBy: { itemName: "asc" } } },
    orderBy: { createdAt: "desc" },
    where: { tenantId, userId },
  })
}

export type Order = Awaited<ReturnType<typeof cachedOrders>>[number]
