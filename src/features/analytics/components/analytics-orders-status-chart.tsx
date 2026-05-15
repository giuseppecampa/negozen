"use client"

import { PieChart as PieChartIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { Pie, PieChart, PieSectorShapeProps, ResponsiveContainer, Sector, Tooltip } from "recharts"

import { AppEmptyState } from "@/components/app/app-empty-state"
import { AnalyticsChartCard } from "@/features/analytics/components/analytics-chart-card"
import { AnalyticsOrderStatusSlice } from "@/features/analytics/types"
import { OrderStatus } from "@/generated/prisma/browser"

const STATUS_COLORS: Record<OrderStatus, string> = {
  [OrderStatus.ACCEPTED]: "var(--color-chart-2)",
  [OrderStatus.CLOSED]: "var(--color-chart-1)",
  [OrderStatus.OPEN]: "var(--color-chart-4)",
  [OrderStatus.REJECTED]: "var(--color-chart-5)",
}

function OrderStatusSector(props: PieSectorShapeProps) {
  const status = props.payload?.status as OrderStatus | undefined
  return <Sector {...props} fill={status ? STATUS_COLORS[status] : props.fill} />
}

function AnalyticsOrdersStatusChart({ data }: { data: AnalyticsOrderStatusSlice[] }) {
  const t = useTranslations("features.analytics.AnalyticsOrdersStatusChart")
  const tStatus = useTranslations("enums.OrderStatus")

  const chartData = data.map((slice) => ({
    ...slice,
    fill: STATUS_COLORS[slice.status],
    name: tStatus(slice.status),
  }))

  return (
    <AnalyticsChartCard description={t("description")} title={t("title")}>
      {chartData.length === 0 ? (
        <AppEmptyState className="h-56" icon={PieChartIcon} title={t("empty")} />
      ) : (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="mx-auto h-56 w-56 shrink-0 sm:mx-0">
            <ResponsiveContainer height="100%" width="100%">
              <PieChart>
                <Pie
                  cx="50%"
                  cy="50%"
                  data={chartData}
                  dataKey="count"
                  innerRadius={58}
                  nameKey="name"
                  outerRadius={88}
                  paddingAngle={2}
                  shape={OrderStatusSector}
                />
                <Tooltip
                  contentStyle={{
                    background: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: "var(--radius)",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="flex flex-1 flex-col gap-2">
            {chartData.map((entry) => (
              <li className="flex items-center justify-between gap-3 text-sm" key={entry.status}>
                <span className="flex items-center gap-2">
                  <span
                    className="size-2.5 rounded-full"
                    style={{ background: STATUS_COLORS[entry.status] }}
                  />
                  {entry.name}
                </span>
                <span className="text-muted-foreground tabular-nums">{entry.count}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </AnalyticsChartCard>
  )
}

export { AnalyticsOrdersStatusChart }
