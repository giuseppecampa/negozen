"use client"

import { MessageCircle } from "lucide-react"
import { useTranslations } from "next-intl"

import { Text } from "@/components/ui/text"
import { OrderAdminCard } from "@/features/orders/components/order-admin-card"
import { OrdersPaginationControls } from "@/features/orders/components/orders-pagination-controls"
import { Order } from "@/features/orders/types"

function OrdersList({
  rows,
  totalCount,
  totalPages,
}: {
  rows: Order[]
  totalCount: number
  totalPages: number
}) {
  const t = useTranslations("features.orders.OrdersList")

  return (
    <div className="flex grow flex-col gap-4 p-2">
      {totalCount === 0 ? (
        <div className="flex grow flex-col items-center justify-center gap-4">
          <MessageCircle className="text-muted-foreground size-10" />
          <Text tone="muted" variant="lead">
            {t("noResults")}
          </Text>
        </div>
      ) : (
        <>
          <ol className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {rows.map((order) => (
              <li className="contents" key={order.id}>
                <OrderAdminCard order={order} />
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
