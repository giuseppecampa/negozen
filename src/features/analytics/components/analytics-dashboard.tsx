"use client"

import { useTranslations } from "next-intl"

import { Text } from "@/components/ui/text"
import { AnalyticsCustomersChart } from "@/features/analytics/components/analytics-customers-chart"
import { AnalyticsKpiCards } from "@/features/analytics/components/analytics-kpi-cards"
import { AnalyticsOrdersStatusChart } from "@/features/analytics/components/analytics-orders-status-chart"
import { AnalyticsRevenueChart } from "@/features/analytics/components/analytics-revenue-chart"
import { AnalyticsTopProductsChart } from "@/features/analytics/components/analytics-top-products-chart"
import { Analytics } from "@/features/analytics/types"

function AnalyticsDashboard({ analytics }: { analytics: Analytics }) {
  const t = useTranslations("features.analytics.AnalyticsDashboard")
  const { customerGrowth, kpis, ordersByStatus, revenueOverTime, topProducts } = analytics
  return (
    <div className="flex flex-col gap-6 p-4 pb-8">
      <Text>{t("subtitle")}</Text>
      <AnalyticsKpiCards kpis={kpis} />
      <AnalyticsRevenueChart data={revenueOverTime} />
      <div className="grid gap-4 xl:grid-cols-2">
        <AnalyticsOrdersStatusChart data={ordersByStatus} />
        <AnalyticsTopProductsChart data={topProducts} />
      </div>
      <AnalyticsCustomersChart data={customerGrowth} />
    </div>
  )
}

export { AnalyticsDashboard }
