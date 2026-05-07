"use client"

import { ChevronDown, Download } from "lucide-react"
import { useFormatter, useTranslations } from "next-intl"
import { useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Image } from "@/components/ui/image"
import { Text } from "@/components/ui/text"
import { TENANT_ROUTES } from "@/constants/routes.constants"
import { ItemPriceBreakdown } from "@/features/items/components/item-price-breakdown"
import { CustomerOrder } from "@/features/orders/types"
import { TenantLink } from "@/i18n/tenant-navigation"
import { formatAmount } from "@/utils/format.utils"
import { cn } from "@/utils/tailwind.utils"

import { OrderStatusBadge } from "./order-status-badge"
import { RecreateCartButton } from "./recreate-cart-button"

type OrderCustomerCardProps = {
  defaultOpen?: boolean
  order: CustomerOrder
}

function OrderCustomerCard({ defaultOpen, order }: OrderCustomerCardProps) {
  const t = useTranslations("features.orders.OrderAdminCard")
  const format = useFormatter()
  const [itemsOpen, setItemsOpen] = useState(defaultOpen)

  return (
    <Card className="gap-3 py-3">
      <CardHeader className="flex flex-col gap-3 px-3">
        <div className="flex w-full items-start justify-between gap-2">
          <CardTitle className="text-base">{format.dateTime(order.createdAt, "long")}</CardTitle>
          <OrderStatusBadge status={order.status} />
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-2 px-3">
        <div className="flex items-center justify-between gap-2">
          <Badge asChild className="rounded-md" size="sm">
            <a href={`/api/orders/${order.id}/pdf`} rel="noopener" target="_blank">
              <Download />
              {t("downloadPdf")}
            </a>
          </Badge>
          <Button
            aria-expanded={itemsOpen}
            className="px-0!"
            onClick={() => setItemsOpen((open) => !open)}
            size="sm"
            variant="ghostHighlighted"
          >
            {t(itemsOpen ? "hideItems" : "showItems", { count: order.items.length })}
            <ChevronDown
              className={cn(
                "shrink-0 transition-transform duration-300 ease-out motion-reduce:transition-none",
                { "rotate-180": itemsOpen }
              )}
            />
          </Button>
        </div>
        <div
          className={cn(
            "grid border-t transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none",
            itemsOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
          )}
        >
          <div className="min-h-0 overflow-hidden">
            <ul className="flex flex-col gap-3 pt-3">
              {order.items.map((line) => (
                <li className="flex flex-col gap-2 border-b pb-3" key={line.id}>
                  {line.itemId ? (
                    <TenantLink href={TENANT_ROUTES.ANONYMOUS_ITEM(line.itemId)}>
                      <Text className="underline-offset-2 hover:underline" variant="body">
                        {line.itemName}
                      </Text>
                    </TenantLink>
                  ) : (
                    <Text variant="body">{line.itemName}</Text>
                  )}
                  <div className="flex gap-3">
                    <Image
                      alt={line.itemName}
                      classNameContainer="relative size-20 shrink-0 self-start overflow-hidden rounded-md border bg-muted"
                      classNamePlaceholder="rounded-md border-0"
                      fill
                      imageUrl={line.imageUrl}
                      sizes="80px"
                    />
                    <div className="flex-1">
                      <ItemPriceBreakdown
                        discount={line.discount}
                        excise={line.excise}
                        packagingSize={line.packagingSize}
                        price={line.price}
                        quantity={line.quantity}
                        vat={line.vat}
                      />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <Text className="text-highlighted self-end py-2 font-medium">
          {t("orderTotal", { amount: formatAmount(order.total, 2) })}
        </Text>
      </CardContent>
      <CardFooter className="mt-auto justify-end px-3">
        <RecreateCartButton orderId={order.id} />
      </CardFooter>
    </Card>
  )
}

export { OrderCustomerCard }
