import "server-only"
import { ColumnFiltersState, SortingState } from "@tanstack/react-table"
import { getTranslations } from "next-intl/server"
import { cacheTag } from "next/cache"

import prisma from "@/clients/prisma.client"
import { TAGS } from "@/constants/tag.constants"
import { requireTenantAdmin } from "@/features/access/dal"
import { OrderStatus, Prisma, Tenant } from "@/generated/prisma/client"
import { safeArray } from "@/utils/safety.utils"

export async function queryUserOrders(tenantId: string, userId: string) {
  "use cache"
  cacheTag(TAGS.TENANT_USER_ORDERS(tenantId, userId))
  return await prisma.order.findMany({
    include: { items: { orderBy: { itemName: "asc" } } },
    orderBy: { createdAt: "desc" },
    where: { tenantId, userId },
  })
}

async function cachedOrdersFiltersOptions(tenant: Tenant) {
  "use cache"
  cacheTag(TAGS.TENANT_ORDERS(tenant.id))
  return {
    status: await prisma.order
      .findMany({ distinct: ["status"], select: { status: true }, where: { tenantId: tenant.id } })
      .then((states) => states.map(({ status }) => status)),
  }
}

async function cachedOrders({
  filters,
  pageIndex,
  pageSize,
  sorting,
  tenant,
}: {
  filters: ColumnFiltersState
  pageIndex: number
  pageSize: number
  sorting: SortingState
  tenant: Tenant
}) {
  "use cache"
  cacheTag(TAGS.TENANT_ORDERS(tenant.id))

  const statusFilter = filters.find((f) => f.id === "status")?.value as OrderStatus[] | undefined

  const orderBy: Prisma.OrderOrderByWithRelationInput[] =
    sorting.length > 0
      ? sorting.map(({ desc, id }) => {
          const dir = desc ? Prisma.SortOrder.desc : Prisma.SortOrder.asc
          if (id === "createdAt" || id === "total" || id === "status") {
            return { [id]: dir }
          }
          if (id === "customer") {
            return { user: { name: dir } }
          }
          return {}
        })
      : [{ createdAt: Prisma.SortOrder.desc }]

  const where: Prisma.OrderWhereInput = {
    tenantId: tenant.id,
    ...(safeArray(statusFilter).length > 0 && { status: { in: statusFilter } }),
  }

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      include: {
        items: { orderBy: { itemName: Prisma.SortOrder.asc } },
        user: {
          select: { businessName: true, name: true, phoneNumber: true, surname: true },
        },
      },
      orderBy,
      skip: pageIndex * pageSize,
      take: pageSize,
      where,
    }),
    prisma.order.count({ where }),
  ])

  const rows = orders.map((order) => ({
    createdAt: order.createdAt,
    customer: {
      businessName: order.user.businessName,
      name: order.user.name,
      phoneNumber: order.user.phoneNumber,
      surname: order.user.surname,
    },
    id: order.id,
    items: order.items,
    itemsCount: order.items.length,
    status: order.status,
    total: order.total,
  }))

  return { rows, totalPages: Math.ceil(total / pageSize) }
}

export async function queryOrdersFiltersOptions() {
  const [{ tenant }, t] = await Promise.all([
    requireTenantAdmin(),
    getTranslations("enums.OrderStatus"),
  ])
  const { status } = await cachedOrdersFiltersOptions(tenant)
  return {
    status: status.map((value) => ({ label: t(value as OrderStatus), value })),
  }
}

export async function queryOrders({
  filters,
  pageIndex,
  pageSize,
  sorting,
}: {
  filters: ColumnFiltersState
  pageIndex: number
  pageSize: number
  sorting: SortingState
}) {
  const { tenant } = await requireTenantAdmin()
  return cachedOrders({ filters, pageIndex, pageSize, sorting, tenant })
}
