"use client"

import { Package } from "lucide-react"
import { useTranslations } from "next-intl"
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"

import { AppEmptyState } from "@/components/app/app-empty-state"
import { AnalyticsChartCard } from "@/features/analytics/components/analytics-chart-card"
import { AnalyticsTopProduct } from "@/features/analytics/types"
import { formatChartAxisCurrency, formatCurrency } from "@/utils/format.utils"

function AnalyticsTopProductsChart({ data }: { data: AnalyticsTopProduct[] }) {
  const t = useTranslations("features.analytics.AnalyticsTopProductsChart")
  return (
    <AnalyticsChartCard description={t("description")} title={t("title")}>
      {data.length === 0 ? (
        <AppEmptyState className="h-72" icon={Package} title={t("empty")} />
      ) : (
        <div className="h-72 w-full">
          <ResponsiveContainer height="100%" width="100%">
            <BarChart
              data={data}
              layout="vertical"
              margin={{ bottom: 0, left: 4, right: 16, top: 0 }}
            >
              <CartesianGrid horizontal={false} stroke="var(--border)" strokeDasharray="4 4" />
              <XAxis
                axisLine={false}
                tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                tickFormatter={(value: number) => formatChartAxisCurrency(value)}
                tickLine={false}
                type="number"
              />
              <YAxis
                axisLine={false}
                dataKey="name"
                tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                tickLine={false}
                type="category"
                width={120}
              />
              <Tooltip
                contentStyle={{
                  background: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--radius)",
                }}
                formatter={(value) => [formatCurrency(Number(value)), t("tooltipValue")]}
              />
              <Bar dataKey="revenue" fill="var(--color-chart-1)" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </AnalyticsChartCard>
  )
}

export { AnalyticsTopProductsChart }
