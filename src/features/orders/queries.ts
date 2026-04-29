import "server-only"
import { cacheTag } from "next/cache"

import prisma from "@/clients/prisma.client"
import { TAGS } from "@/constants/tag.constants"
import { requireTenantAdmin } from "@/features/access/dal"
import { OrdersSearchParams } from "@/features/orders/parsers"
import { Prisma, Tenant } from "@/generated/prisma/client"
import { getOrdersCreatedAtFloor, mapRow, type Order } from "@/lib/utils/orders.utils"

export type { Order } from "@/lib/utils/orders.utils"

async function cachedOrders(searchParams: OrdersSearchParams, tenant: Tenant) {
  "use cache"
  cacheTag(TAGS.TENANT_ORDERS(tenant.id))

  const floor = getOrdersCreatedAtFloor(searchParams.timeRange)
  const dateFilter = floor ? Prisma.sql`AND o."createdAt" >= ${floor}` : Prisma.empty

  const countResult = await prisma.$queryRaw<{ count: bigint }[]>`
    SELECT COUNT(*)::bigint AS count
    FROM "Order" o
    WHERE o."tenantId" = ${tenant.id}
    ${dateFilter}
  `
  const totalCount = countResult.length > 0 ? Number(countResult[0].count) : 0
  const totalPages = Math.max(1, Math.ceil(totalCount / searchParams.pageSize))
  const safePageIndex = Math.min(searchParams.pageIndex, totalPages - 1)
  const skip = safePageIndex * searchParams.pageSize
  const take = searchParams.pageSize

  const idRows = await prisma.$queryRaw<{ id: string }[]>`
    SELECT o.id
    FROM "Order" o
    WHERE o."tenantId" = ${tenant.id}
    ${dateFilter}
    ORDER BY
      CASE o.status::text
        WHEN 'OPEN' THEN 0
        WHEN 'ACCEPTED' THEN 1
        WHEN 'REJECTED' THEN 2
        WHEN 'CLOSED' THEN 3
        ELSE 4
      END ASC,
      o."createdAt" DESC
    LIMIT ${take} OFFSET ${skip}
  `

  const ids = idRows.map((r) => r.id)
  if (ids.length === 0) {
    return { rows: [] as Order[], totalCount, totalPages }
  }

  const orders = await prisma.order.findMany({
    include: {
      items: { orderBy: { itemName: Prisma.SortOrder.asc } },
      user: {
        select: { businessName: true, id: true, name: true, phoneNumber: true, surname: true },
      },
    },
    where: { id: { in: ids }, tenantId: tenant.id },
  })

  const byId = new Map(orders.map((o) => [o.id, o]))
  const rows = ids.map((id) => mapRow(byId.get(id)!))

  return { rows, totalCount, totalPages }
}

export async function queryOrders(searchParams: OrdersSearchParams) {
  const { tenant } = await requireTenantAdmin()
  return cachedOrders(searchParams, tenant)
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
