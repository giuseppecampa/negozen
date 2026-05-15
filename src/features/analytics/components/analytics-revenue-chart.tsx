"use client"

import { useTranslations } from "next-intl"
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import { AnalyticsChartCard } from "@/features/analytics/components/analytics-chart-card"
import { AnalyticsRevenueDataPoint } from "@/features/analytics/types"
import { formatChartAxisCurrency, formatCurrency } from "@/utils/format.utils"

function AnalyticsRevenueChart({ data }: { data: AnalyticsRevenueDataPoint[] }) {
  const t = useTranslations("features.analytics.AnalyticsRevenueChart")
  return (
    <AnalyticsChartCard description={t("description")} title={t("title")}>
      <div className="h-64 w-full">
        <ResponsiveContainer height="100%" width="100%">
          <AreaChart data={data} margin={{ bottom: 0, left: 0, right: 8, top: 8 }}>
            <defs>
              <linearGradient id="revenueGradient" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="var(--color-chart-2)" stopOpacity={0.35} />
                <stop offset="100%" stopColor="var(--color-chart-2)" stopOpacity={0.02} />
              </linearGradient>
            </defs>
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
              axisLine={false}
              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
              tickFormatter={(value: number) => formatChartAxisCurrency(value)}
              tickLine={false}
              width={52}
            />
            <Tooltip
              contentStyle={{
                background: "var(--card)",
                border: "1px solid var(--border)",
                borderRadius: "var(--radius)",
                color: "var(--foreground)",
              }}
              formatter={(value) => [formatCurrency(Number(value)), t("tooltipValue")]}
              labelFormatter={(label) => String(label)}
            />
            <Area
              dataKey="revenue"
              fill="url(#revenueGradient)"
              stroke="var(--color-chart-2)"
              strokeWidth={2}
              type="monotone"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </AnalyticsChartCard>
  )
}

export { AnalyticsRevenueChart }
