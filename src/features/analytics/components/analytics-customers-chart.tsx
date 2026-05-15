"use client"

import { useTranslations } from "next-intl"
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"

import { AnalyticsChartCard } from "@/features/analytics/components/analytics-chart-card"
import { AnalyticsCustomerGrowthPoint } from "@/features/analytics/types"

function AnalyticsCustomersChart({ data }: { data: AnalyticsCustomerGrowthPoint[] }) {
  const t = useTranslations("features.analytics.AnalyticsCustomersChart")
  return (
    <AnalyticsChartCard description={t("description")} title={t("title")}>
      <div className="h-64 w-full">
        <ResponsiveContainer height="100%" width="100%">
          <BarChart data={data} margin={{ bottom: 0, left: 0, right: 8, top: 8 }}>
            <CartesianGrid stroke="var(--border)" strokeDasharray="4 4" vertical={false} />
            <XAxis
              axisLine={false}
              dataKey="label"
              interval="preserveStartEnd"
              minTickGap={24}
              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              axisLine={false}
              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
              tickLine={false}
              width={32}
            />
            <Tooltip
              contentStyle={{
                background: "var(--card)",
                border: "1px solid var(--border)",
                borderRadius: "var(--radius)",
              }}
              formatter={(value) => [Number(value), t("tooltipValue")]}
            />
            <Bar dataKey="count" fill="var(--color-chart-3)" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </AnalyticsChartCard>
  )
}

export { AnalyticsCustomersChart }
