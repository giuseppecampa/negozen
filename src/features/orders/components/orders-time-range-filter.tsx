"use client"

import { CalendarRange } from "lucide-react"
import { useTranslations } from "next-intl"
import { useQueryStates } from "nuqs"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ORDERS_TIME_RANGES, ordersParsers, OrdersTimeRange } from "@/features/orders/parsers"
import { cn } from "@/utils/tailwind.utils"

function OrdersTimeRangeFilter() {
  const t = useTranslations("features.orders.OrdersTimeRangeFilter")
  const [{ timeRange }, setSearchParams] = useQueryStates(ordersParsers)
  const [isOpen, setIsOpen] = useState(false)

  return (
    <DropdownMenu onOpenChange={setIsOpen} open={isOpen}>
      <DropdownMenuTrigger asChild>
        <Button className="bg-card relative" size="icon" variant="outline">
          <CalendarRange
            className={cn("transition-transform duration-200", { "rotate-180": isOpen })}
          />
          <span className="sr-only">{t("trigger")}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {ORDERS_TIME_RANGES.map((range: OrdersTimeRange) => (
          <DropdownMenuCheckboxItem
            checked={timeRange === range}
            className="cursor-pointer justify-between"
            key={range}
            onClick={() =>
              setSearchParams((previous) => ({ ...previous, pageIndex: 0, timeRange: range }))
            }
          >
            {t(range)}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export { OrdersTimeRangeFilter }
