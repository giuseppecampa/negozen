"use client"

import { ArrowDownRight, ArrowUpRight, Package, ShoppingBag, TrendingUp, Users } from "lucide-react"
import { useTranslations } from "next-intl"

import { Card, CardContent } from "@/components/ui/card"
import { Text } from "@/components/ui/text"
import { AnalyticsKpis } from "@/features/analytics/types"
import { formatCurrency } from "@/utils/format.utils"
import { cn } from "@/utils/tailwind.utils"

function AnalyticsKpiCards({ kpis }: { kpis: AnalyticsKpis }) {
  const t = useTranslations("features.analytics.AnalyticsKpiCards")

  const cards = [
    {
      formatter: (value: number) => formatCurrency(value),
      icon: TrendingUp,
      key: "revenue" as const,
      trend: kpis.revenueChangePercent,
      value: kpis.totalRevenue,
    },
    {
      icon: ShoppingBag,
      key: "orders" as const,
      value: kpis.ordersCount,
    },
    {
      icon: Users,
      key: "customers" as const,
      value: kpis.activeCustomers,
    },
    {
      icon: Package,
      key: "items" as const,
      value: kpis.catalogItems,
    },
  ]

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cards.map(({ formatter, icon: Icon, key, trend, value }) => (
        <Card className="gap-3 py-4" key={key}>
          <CardContent className="flex flex-col gap-3 px-4">
            <div className="bg-secondary text-muted-foreground flex size-9 items-center justify-center rounded-lg">
              <Icon className="size-4" />
            </div>
            <div className="flex flex-col gap-1">
              <Text className="text-muted-foreground text-xs">{t(`${key}.label`)}</Text>
              <Text className="text-xl font-semibold tabular-nums">
                {formatter ? formatter(value) : value.toLocaleString("it-IT")}
              </Text>
              {key === "revenue" && trend !== null && (
                <Text
                  className={cn(
                    "flex items-center gap-0.5 text-xs font-medium",
                    trend >= 0 ? "text-success" : "text-destructive"
                  )}
                >
                  {trend >= 0 ? (
                    <ArrowUpRight className="size-3.5" />
                  ) : (
                    <ArrowDownRight className="size-3.5" />
                  )}
                  {t("revenueTrend", { percent: Math.abs(trend).toFixed(1) })}
                </Text>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

export { AnalyticsKpiCards }
