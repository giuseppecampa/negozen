"use client"

import { Calendar } from "lucide-react"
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

function OrdersTimeRangeFilter({ withLabel }: { withLabel?: boolean }) {
  const t = useTranslations("features.orders.OrdersTimeRangeFilter")
  const [{ timeRange }, setSearchParams] = useQueryStates(ordersParsers)
  const [isOpen, setIsOpen] = useState(false)

  return (
    <DropdownMenu onOpenChange={setIsOpen} open={isOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          className={cn("bg-card relative", { "grow sm:flex-0": withLabel })}
          size={withLabel ? "default" : "icon"}
          variant="outline"
        >
          <Calendar />
          {withLabel ? t(timeRange) : <span className="sr-only">{t(timeRange)}</span>}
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
