import { useFormatter, useTranslations } from "next-intl"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Text } from "@/components/ui/text"
import { OrderStatus } from "@/generated/prisma/enums"
import { formatAmount } from "@/utils/format.utils"

import { RecreateCartButton } from "./recreate-cart-button"

type OrderCardItem = {
  id: string
  itemName: string
  quantity: number
  subtotal: number
  unitPrice: number
}

type OrderCardOrder = {
  createdAt: Date
  id: string
  items: OrderCardItem[]
  status: OrderStatus
  total: number
}

const STATUS_VARIANTS: Record<OrderStatus, "default" | "destructive" | "highlighted" | "success"> =
  {
    ACCEPTED: "success",
    CLOSED: "default",
    OPEN: "highlighted",
    REJECTED: "destructive",
  }

function OrderCard({ order }: { order: OrderCardOrder }) {
  const tStatus = useTranslations("enums.OrderStatus")
  const t = useTranslations("features.orders.OrderCard")
  const format = useFormatter()
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between gap-2">
        <div className="flex flex-col gap-1">
          <CardTitle className="text-base">
            {format.dateTime(order.createdAt, {
              day: "2-digit",
              hour: "2-digit",
              minute: "2-digit",
              month: "long",
              year: "numeric",
            })}
          </CardTitle>
          <Text tone="muted" variant="helper">
            {t("itemsCount", { count: order.items.length })}
          </Text>
        </div>
        <Badge variant={STATUS_VARIANTS[order.status]}>{tStatus(order.status)}</Badge>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <ul className="flex flex-col gap-1.5">
          {order.items.map((item) => (
            <li className="flex items-start justify-between gap-3" key={item.id}>
              <Text as="span" className="flex-1">
                {item.itemName}
              </Text>
              <Text as="span" className="whitespace-nowrap" tone="muted">
                {`${item.quantity} × ${formatAmount(item.unitPrice, 2)}€`}
              </Text>
              <Text as="span" className="w-20" variant="body">
                {`${formatAmount(item.subtotal, 2)}€`}
              </Text>
            </li>
          ))}
        </ul>
        <div className="flex items-center justify-between border-t pt-3">
          <Text as="span">{t("total")}</Text>
          <Text as="span">{`${formatAmount(order.total, 2)}€`}</Text>
        </div>
        <div className="flex justify-end">
          <RecreateCartButton orderId={order.id} />
        </div>
      </CardContent>
    </Card>
  )
}

export { OrderCard }
