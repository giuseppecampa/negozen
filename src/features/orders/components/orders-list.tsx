"use client"

import { MessageCircle } from "lucide-react"
import { useTranslations } from "next-intl"
import { useQueryStates } from "nuqs"

import { AppEmptyState } from "@/components/app/app-empty-state"
import { OrderAdminCard } from "@/features/orders/components/order-admin-card"
import { OrdersPaginationControls } from "@/features/orders/components/orders-pagination-controls"
import { ordersParsers } from "@/features/orders/parsers"
import { Order } from "@/features/orders/types"
import { useScrollTopOnKeyChange } from "@/lib/hooks/use-scroll-top-on-key-change"

type OrdersListProps = {
  rows: Order[]
  totalCount: number
  totalPages: number
}

function OrdersList({ rows, totalCount, totalPages }: OrdersListProps) {
  const t = useTranslations("features.orders.OrdersList")
  const [query] = useQueryStates(ordersParsers)
  useScrollTopOnKeyChange(JSON.stringify(query))
  return (
    <div className="flex grow flex-col gap-4 p-2">
      {totalCount === 0 ? (
        <AppEmptyState icon={MessageCircle} title={t("noResults")} />
      ) : (
        <>
          <ol className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {rows.map((order, index) => (
              <li className="contents" key={order.id}>
                <OrderAdminCard defaultOpen={index === 0} order={order} />
              </li>
            ))}
          </ol>
          <OrdersPaginationControls totalPages={totalPages} />
        </>
      )}
    </div>
  )
}

export { OrdersList }
