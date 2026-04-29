import "server-only"
import { cacheTag } from "next/cache"

import prisma from "@/clients/prisma.client"
import { TAGS } from "@/constants/tag.constants"
import { requireTenantAdmin } from "@/features/access/dal"
import { OrdersSearchParams } from "@/features/orders/parsers"
import { Prisma, Tenant } from "@/generated/prisma/client"
import { getOrdersCreatedAtFloor, mapRow, type Order } from "@/lib/utils/orders.utils"
import { getUserDisplayName } from "@/lib/utils/user.utils"

export type { Order } from "@/lib/utils/orders.utils"

async function cachedOrderSuggestions(tenant: Tenant) {
  "use cache"
  cacheTag(TAGS.TENANT_ORDER_SUGGESTIONS(tenant.id))

  const rows = await prisma.order.findMany({
    distinct: ["userId"],
    select: {
      user: { select: { businessName: true, name: true, surname: true } },
    },
    where: { tenantId: tenant.id },
  })

  const labels = new Set<string>()
  for (const row of rows) {
    const display = getUserDisplayName(row.user)
    if (display) labels.add(display)
  }

  return [...labels].sort((a, b) => a.localeCompare(b)).map((label) => ({ label, value: label }))
}

async function cachedOrders(searchParams: OrdersSearchParams, tenant: Tenant) {
  "use cache"
  cacheTag(TAGS.TENANT_ORDERS(tenant.id))

  const floor = getOrdersCreatedAtFloor(searchParams.timeRange)
  const dateFilter = floor ? Prisma.sql`AND o."createdAt" >= ${floor}` : Prisma.empty
  const q = searchParams.q.trim()
  const searchFilter = q
    ? Prisma.sql`AND (
        CONCAT(
          COALESCE(u.name, ''),
          ' ',
          COALESCE(u.surname, ''),
          ' ',
          COALESCE(u."businessName", '')
        ) ILIKE ${`%${q}%`}
      )`
    : Prisma.empty

  const countResult = await prisma.$queryRaw<{ count: bigint }[]>`
    SELECT COUNT(*)::bigint AS count
    FROM "Order" o
    INNER JOIN "User" u ON u.id = o."userId"
    WHERE o."tenantId" = ${tenant.id}
    ${dateFilter}
    ${searchFilter}
  `
  const totalCount = countResult.length > 0 ? Number(countResult[0].count) : 0
  const totalPages = Math.max(1, Math.ceil(totalCount / searchParams.pageSize))
  const safePageIndex = Math.min(searchParams.pageIndex, totalPages - 1)
  const skip = safePageIndex * searchParams.pageSize
  const take = searchParams.pageSize

  const idRows = await prisma.$queryRaw<{ id: string }[]>`
    SELECT o.id
    FROM "Order" o
    INNER JOIN "User" u ON u.id = o."userId"
    WHERE o."tenantId" = ${tenant.id}
    ${dateFilter}
    ${searchFilter}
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

export async function queryOrderSuggestions() {
  const { tenant } = await requireTenantAdmin()
  return cachedOrderSuggestions(tenant)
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
