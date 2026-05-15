import "server-only"
import { format, subDays } from "date-fns"
import { it } from "date-fns/locale"
import { cacheTag } from "next/cache"

import prisma from "@/clients/prisma.client"
import { TAGS } from "@/constants/tag.constants"
import { requireTenantAdmin } from "@/features/access/dal"
import { AnalyticsCustomerGrowthPoint, AnalyticsRevenueDataPoint } from "@/features/analytics/types"
import {
  OrderStatus,
  Prisma,
  Tenant,
  TenantMemberRole,
  TenantMemberStatus,
} from "@/generated/prisma/client"

const PERIOD_DAYS = 30
const COMPLETED_STATUSES: OrderStatus[] = [OrderStatus.ACCEPTED, OrderStatus.CLOSED]

function fillRevenueSeries(
  rows: { day: Date; revenue: number }[],
  periodStart: Date
): AnalyticsRevenueDataPoint[] {
  const byDay = new Map(rows.map((row) => [format(row.day, "yyyy-MM-dd"), row.revenue]))
  const days = Array.from({ length: PERIOD_DAYS }, (_, index) =>
    subDays(new Date(), PERIOD_DAYS - 1 - index)
  ).filter((day) => day >= periodStart)

  return days.map((day) => {
    const date = format(day, "yyyy-MM-dd")
    return {
      date,
      label: format(day, "d MMM", { locale: it }),
      revenue: byDay.get(date) ?? 0,
    }
  })
}

function fillCustomerGrowthSeries(
  rows: { count: bigint; day: Date }[],
  periodStart: Date,
  currentTotal: number
): AnalyticsCustomerGrowthPoint[] {
  const newByDay = new Map(rows.map((row) => [format(row.day, "yyyy-MM-dd"), Number(row.count)]))
  const days = Array.from({ length: PERIOD_DAYS }, (_, index) =>
    subDays(new Date(), PERIOD_DAYS - 1 - index)
  ).filter((day) => day >= periodStart)

  const newInPeriod = rows.reduce((sum, row) => sum + Number(row.count), 0)
  let running = Math.max(0, currentTotal - newInPeriod)

  return days.map((day) => {
    const date = format(day, "yyyy-MM-dd")
    running += newByDay.get(date) ?? 0
    return {
      count: running,
      date,
      label: format(day, "d MMM", { locale: it }),
    }
  })
}

async function cachedAnalytics(tenant: Tenant) {
  "use cache"
  cacheTag(
    TAGS.TENANT_ANALYTICS(tenant.id),
    TAGS.TENANT_ORDERS(tenant.id),
    TAGS.TENANT_CUSTOMERS(tenant.id)
  )

  const periodStart = subDays(new Date(), PERIOD_DAYS)
  const previousPeriodStart = subDays(periodStart, PERIOD_DAYS)

  const [
    ordersCount,
    totalRevenueAgg,
    currentRevenueAgg,
    previousRevenueAgg,
    activeCustomers,
    catalogItems,
    revenueRows,
    statusRows,
    topProductRows,
    customerRows,
  ] = await Promise.all([
    prisma.order.count({ where: { tenantId: tenant.id } }),
    prisma.order.aggregate({
      _sum: { total: true },
      where: { status: { in: COMPLETED_STATUSES }, tenantId: tenant.id },
    }),
    prisma.order.aggregate({
      _sum: { total: true },
      where: {
        createdAt: { gte: periodStart },
        status: { in: COMPLETED_STATUSES },
        tenantId: tenant.id,
      },
    }),
    prisma.order.aggregate({
      _sum: { total: true },
      where: {
        createdAt: { gte: previousPeriodStart, lt: periodStart },
        status: { in: COMPLETED_STATUSES },
        tenantId: tenant.id,
      },
    }),
    prisma.tenantMember.count({
      where: {
        role: TenantMemberRole.CUSTOMER,
        status: TenantMemberStatus.APPROVED,
        tenantId: tenant.id,
      },
    }),
    prisma.item.count({ where: { tenantId: tenant.id } }),
    prisma.$queryRaw<{ day: Date; revenue: number }[]>`
      SELECT DATE(o."createdAt") AS day, COALESCE(SUM(o.total), 0)::float AS revenue
      FROM "Order" o
      WHERE o."tenantId" = ${tenant.id}
        AND o.status::text IN (${Prisma.join(COMPLETED_STATUSES)})
        AND o."createdAt" >= ${periodStart}
      GROUP BY DATE(o."createdAt")
      ORDER BY day ASC
    `,
    prisma.order.groupBy({
      _count: { _all: true },
      by: ["status"],
      where: { createdAt: { gte: periodStart }, tenantId: tenant.id },
    }),
    prisma.$queryRaw<{ name: string; revenue: number }[]>`
      SELECT oi."itemName" AS name, COALESCE(SUM(oi.subtotal), 0)::float AS revenue
      FROM "OrderItem" oi
      INNER JOIN "Order" o ON o.id = oi."orderId"
      WHERE o."tenantId" = ${tenant.id}
        AND o."createdAt" >= ${periodStart}
        AND o.status::text IN (${Prisma.join(COMPLETED_STATUSES)})
      GROUP BY oi."itemName"
      ORDER BY revenue DESC
      LIMIT 5
    `,
    prisma.$queryRaw<{ count: bigint; day: Date }[]>`
      SELECT DATE(tm."createdAt") AS day, COUNT(*)::bigint AS count
      FROM "TenantMember" tm
      WHERE tm."tenantId" = ${tenant.id}
        AND tm.role::text = ${TenantMemberRole.CUSTOMER}
        AND tm.status::text = ${TenantMemberStatus.APPROVED}
        AND tm."createdAt" >= ${periodStart}
      GROUP BY DATE(tm."createdAt")
      ORDER BY day ASC
    `,
  ])

  const totalRevenue = totalRevenueAgg._sum.total ?? 0
  const currentRevenue = currentRevenueAgg._sum.total ?? 0
  const previousRevenue = previousRevenueAgg._sum.total ?? 0
  const revenueChangePercent =
    previousRevenue > 0 ? ((currentRevenue - previousRevenue) / previousRevenue) * 100 : null

  return {
    customerGrowth: fillCustomerGrowthSeries(customerRows, periodStart, activeCustomers),
    kpis: {
      activeCustomers,
      catalogItems,
      ordersCount,
      revenueChangePercent,
      totalRevenue,
    },
    ordersByStatus: statusRows.map((row) => ({
      count: row._count._all,
      status: row.status,
    })),
    revenueOverTime: fillRevenueSeries(revenueRows, periodStart),
    topProducts: topProductRows.map((row) => ({
      name: row.name,
      revenue: row.revenue,
    })),
  }
}

export async function queryAnalytics() {
  const { tenant } = await requireTenantAdmin()
  return cachedAnalytics(tenant)
}
