"use client"

import { MessageCircle } from "lucide-react"
import { useTranslations } from "next-intl"
import { useQueryStates } from "nuqs"
import { useMemo } from "react"

import { Text } from "@/components/ui/text"
import { OrderAdminCard } from "@/features/orders/components/order-admin-card"
import { OrdersPagination } from "@/features/orders/components/orders-pagination"
import { ordersParsers, OrdersTimeRange } from "@/features/orders/parsers"
import { Order } from "@/features/orders/queries"

const PAGE_SIZE = 4

const TIME_RANGE_TO_DAYS: Record<OrdersTimeRange, number | null> = {
  all: null,
  last6Months: 180,
  lastMonth: 30,
  lastWeek: 7,
  lastYear: 365,
  today: 1,
}

function getTimeRangeFloor(range: OrdersTimeRange) {
  if (range === "all") return null
  if (range === "today") {
    const start = new Date()
    start.setHours(0, 0, 0, 0)
    return start
  }
  const days = TIME_RANGE_TO_DAYS[range]
  if (days === null) return null
  const start = new Date()
  start.setDate(start.getDate() - days)
  return start
}

function OrdersList({ orders }: { orders: Order[] }) {
  const t = useTranslations("features.orders.OrdersList")
  const [{ pageIndex, timeRange }] = useQueryStates(ordersParsers)

  const filteredOrders = useMemo(() => {
    const floor = getTimeRangeFloor(timeRange)
    if (!floor) return orders
    return orders.filter((order) => order.createdAt >= floor)
  }, [orders, timeRange])

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE))
  const safePageIndex = Math.min(pageIndex, totalPages - 1)
  const pagedOrders = filteredOrders.slice(
    safePageIndex * PAGE_SIZE,
    safePageIndex * PAGE_SIZE + PAGE_SIZE
  )

  return (
    <div className="flex grow flex-col gap-4 p-2">
      {filteredOrders.length === 0 ? (
        <div className="flex grow flex-col items-center justify-center gap-4">
          <MessageCircle className="text-muted-foreground size-10" />
          <Text tone="muted" variant="lead">
            {t("noResults")}
          </Text>
        </div>
      ) : (
        <>
          <ol className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {pagedOrders.map((order) => (
              <li className="contents" key={order.id}>
                <OrderAdminCard order={order} />
              </li>
            ))}
          </ol>
          <OrdersPagination totalPages={totalPages} />
        </>
      )}
    </div>
  )
}

export { OrdersList }
