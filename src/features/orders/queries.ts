import "server-only"
import { cacheTag } from "next/cache"

import prisma from "@/clients/prisma.client"
import { TAGS } from "@/constants/tag.constants"
import { requireTenantAdmin, requireTenantCustomer } from "@/features/access/dal"
import { OrdersSearchParams } from "@/features/orders/parsers"
import { CustomerOrder, Order } from "@/features/orders/types"
import { getOrdersCreatedAtFloor, mapCustomerOrder, mapOrder } from "@/features/orders/utils"
import { OrderStatus, Prisma, Tenant } from "@/generated/prisma/client"
import { getUserDisplayName } from "@/lib/utils/user.utils"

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

  const labels = new Set(rows.map((row) => getUserDisplayName(row.user)).filter(Boolean))

  return [...labels].sort((a, b) => a.localeCompare(b)).map((label) => ({ label, value: label }))
}

async function cachedOrders(searchParams: OrdersSearchParams, tenant: Tenant) {
  "use cache"
  cacheTag(TAGS.TENANT_ORDERS(tenant.id))

  const floor = getOrdersCreatedAtFloor(searchParams.timeRange)
  const dateFilter = floor ? Prisma.sql`AND o."createdAt" >= ${floor}` : Prisma.empty
  const q = searchParams.q.trim()
  const searchFilter = q
    ? Prisma.sql`AND CONCAT_WS(' ', u.name, u.surname, u."businessName") ILIKE ${`%${q}%`}`
    : Prisma.empty
  const stateFilter =
    searchParams.states.length > 0
      ? Prisma.sql`AND o.status::text IN (${Prisma.join(searchParams.states)})`
      : Prisma.empty

  const countResult = await prisma.$queryRaw<{ count: bigint }[]>`
    SELECT COUNT(*)::bigint AS count
    FROM "Order" o
    INNER JOIN "User" u ON u.id = o."userId"
    WHERE o."tenantId" = ${tenant.id}
    ${dateFilter}
    ${searchFilter}
    ${stateFilter}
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
    ${stateFilter}
    ORDER BY
      CASE o.status::text
        WHEN 'OPEN' THEN 0
        WHEN 'ACCEPTED' THEN 1
        WHEN 'CLOSED' THEN 2
        WHEN 'REJECTED' THEN 3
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
  const rows = ids.flatMap((id) => {
    const order = byId.get(id)
    return order ? [mapOrder(order)] : []
  })

  return { rows, totalCount, totalPages }
}

async function cachedCustomerOrders(
  searchParams: OrdersSearchParams,
  tenantId: string,
  userId: string
) {
  "use cache"
  cacheTag(TAGS.TENANT_CUSTOMER_ORDERS(tenantId, userId))

  const floor = getOrdersCreatedAtFloor(searchParams.timeRange)
  const dateFilter = floor ? Prisma.sql`AND o."createdAt" >= ${floor}` : Prisma.empty
  const stateFilter =
    searchParams.states.length > 0
      ? Prisma.sql`AND o.status::text IN (${Prisma.join(searchParams.states)})`
      : Prisma.empty

  const countResult = await prisma.$queryRaw<{ count: bigint }[]>`
    SELECT COUNT(*)::bigint AS count
    FROM "Order" o
    WHERE o."tenantId" = ${tenantId}
      AND o."userId" = ${userId}
    ${dateFilter}
    ${stateFilter}
  `
  const totalCount = countResult.length > 0 ? Number(countResult[0].count) : 0
  const totalPages = Math.max(1, Math.ceil(totalCount / searchParams.pageSize))
  const safePageIndex = Math.min(searchParams.pageIndex, totalPages - 1)
  const skip = safePageIndex * searchParams.pageSize
  const take = searchParams.pageSize

  const idRows = await prisma.$queryRaw<{ id: string }[]>`
    SELECT o.id
    FROM "Order" o
    WHERE o."tenantId" = ${tenantId}
      AND o."userId" = ${userId}
    ${dateFilter}
    ${stateFilter}
    ORDER BY
      CASE o.status::text
        WHEN 'OPEN' THEN 0
        WHEN 'ACCEPTED' THEN 1
        WHEN 'CLOSED' THEN 2
        WHEN 'REJECTED' THEN 3
        ELSE 4
      END ASC,
      o."createdAt" DESC
    LIMIT ${take} OFFSET ${skip}
  `

  const ids = idRows.map((r) => r.id)
  if (ids.length === 0) {
    return { rows: [] as CustomerOrder[], totalCount, totalPages }
  }

  const orders = await prisma.order.findMany({
    include: {
      items: { orderBy: { itemName: Prisma.SortOrder.asc } },
    },
    where: { id: { in: ids }, tenantId, userId },
  })

  const byId = new Map(orders.map((o) => [o.id, o]))
  const rows = ids.flatMap((id) => {
    const order = byId.get(id)
    return order ? [mapCustomerOrder(order)] : []
  })

  return { rows, totalCount, totalPages }
}

export async function queryAdminOpenOrdersCount(tenantId: string) {
  "use cache"
  cacheTag(TAGS.TENANT_ORDERS(tenantId))
  return prisma.order.count({
    where: { status: { in: [OrderStatus.OPEN, OrderStatus.ACCEPTED] }, tenantId },
  })
}

export async function queryCustomerOpenOrdersCount(tenantId: string, userId: string) {
  "use cache"
  cacheTag(TAGS.TENANT_CUSTOMER_ORDERS(tenantId, userId))
  return prisma.order.count({
    where: { status: { in: [OrderStatus.OPEN, OrderStatus.ACCEPTED] }, tenantId, userId },
  })
}

export async function queryOrders(searchParams: OrdersSearchParams) {
  const { tenant } = await requireTenantAdmin()
  return cachedOrders(searchParams, tenant)
}

export async function queryOrderSuggestions() {
  const { tenant } = await requireTenantAdmin()
  return cachedOrderSuggestions(tenant)
}

export async function queryCustomerOrders(searchParams: OrdersSearchParams) {
  const { tenant, user } = await requireTenantCustomer()
  return cachedCustomerOrders(searchParams, tenant.id, user.id)
}
