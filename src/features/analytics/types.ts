import { OrderStatus } from "@/generated/prisma/client"

export type Analytics = {
  customerGrowth: AnalyticsCustomerGrowthPoint[]
  kpis: AnalyticsKpis
  ordersByStatus: AnalyticsOrderStatusSlice[]
  revenueOverTime: AnalyticsRevenueDataPoint[]
  topProducts: AnalyticsTopProduct[]
}

export type AnalyticsCustomerGrowthPoint = {
  count: number
  date: string
  label: string
}

export type AnalyticsKpis = {
  activeCustomers: number
  catalogItems: number
  ordersCount: number
  revenueChangePercent: number | null
  totalRevenue: number
}

export type AnalyticsOrderStatusSlice = {
  count: number
  status: OrderStatus
}

export type AnalyticsRevenueDataPoint = {
  date: string
  label: string
  revenue: number
}

export type AnalyticsTopProduct = {
  name: string
  revenue: number
}
