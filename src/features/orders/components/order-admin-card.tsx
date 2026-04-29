"use client"

import { Check, CheckCheck, ChevronDown, Phone, X } from "lucide-react"
import { useFormatter, useTranslations } from "next-intl"
import { useState, useTransition } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Image } from "@/components/ui/image"
import { Loader } from "@/components/ui/loader"
import { Text } from "@/components/ui/text"
import { updateOrderStatus } from "@/features/orders/actions"
import { Order } from "@/features/orders/queries"
import { OrderStatus } from "@/generated/prisma/enums"
import { useTenantRouter } from "@/i18n/tenant-navigation"
import { getUserDisplayName } from "@/lib/utils/user.utils"
import { dialog } from "@/services/dialog.service"
import { checkActionResult } from "@/utils/action.client.utils"
import { formatAmount } from "@/utils/format.utils"
import { cn } from "@/utils/tailwind.utils"

import { OrderStatusBadge } from "./order-status-badge"

function OrderAdminCard({ order }: { order: Order }) {
  const t = useTranslations("features.orders.OrderAdminCard")
  const tActions = useTranslations("actions.orders")
  const format = useFormatter()
  const router = useTenantRouter()
  const [isPending, startTransition] = useTransition()
  const [itemsOpen, setItemsOpen] = useState(false)

  async function transition(nextStatus: OrderStatus, loading: string, success: string) {
    if (nextStatus === OrderStatus.REJECTED) {
      const confirmed = await dialog.confirm({
        description: t("rejectConfirmDescription", {
          customer: getUserDisplayName(order.customer),
        }),
        title: t("rejectConfirmTitle"),
        titleCancel: t("rejectConfirmCancel"),
        titleConfirm: t("rejectConfirmConfirm"),
      })
      if (!confirmed) return
    }
    toast.promise(
      updateOrderStatus(order.id, nextStatus).catch(() => {}),
      {
        error: (error) => error.message,
        loading,
        success: (result) => {
          checkActionResult(result)
          startTransition(router.refresh)
          return success
        },
      }
    )
  }

  return (
    <Card className="gap-2 py-3">
      <CardHeader className="flex flex-col gap-3 px-3">
        <div className="flex w-full items-start justify-between gap-2">
          <CardTitle className="text-base">{format.dateTime(order.createdAt, "long")}</CardTitle>
          <OrderStatusBadge status={order.status} />
        </div>
        <div className="flex w-full items-center gap-3">
          <Button asChild className="rounded-full" size="icon">
            <a href={`tel:${order.customer.phoneNumber}`}>
              <Phone />
            </a>
          </Button>
          <CardTitle className="text-base font-normal">
            {getUserDisplayName(order.customer)}
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-2 px-3">
        <Button
          aria-expanded={itemsOpen}
          className="self-end px-0!"
          onClick={() => setItemsOpen((open) => !open)}
          size="sm"
          variant="ghostHighlighted"
        >
          {t(itemsOpen ? "hideItems" : "showItems", { count: order.items.length })}
          <ChevronDown
            aria-hidden
            className={cn(
              "shrink-0 transition-transform duration-300 ease-out motion-reduce:transition-none",
              itemsOpen && "rotate-180"
            )}
          />
        </Button>
        <div
          className={cn(
            "grid border-t transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none",
            itemsOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
          )}
        >
          <div className="min-h-0 overflow-hidden">
            <ul className="flex flex-col gap-1.5 pt-3">
              {order.items.map((item) => (
                <li className="flex items-start gap-3" key={item.id}>
                  <Image
                    alt={item.itemName}
                    aria-hidden
                    classNameContainer="relative size-11 shrink-0 overflow-hidden rounded-md border bg-muted"
                    classNamePlaceholder="rounded-md border-0"
                    fill
                    imageUrl={item.item?.imageUrl}
                    sizes="44px"
                  />
                  <Text as="span" className="min-w-0 flex-1" variant="body">
                    {item.itemName}
                  </Text>
                  <Text
                    as="span"
                    className="shrink-0 whitespace-nowrap"
                    tone="muted"
                    variant="body"
                  >
                    {`${item.quantity} × ${formatAmount(item.unitPrice, 2)}€`}
                  </Text>
                  <Text as="span" className="w-20 shrink-0 text-right" variant="body">
                    {`${formatAmount(item.subtotal, 2)}€`}
                  </Text>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="flex items-center justify-between pt-3">
          <Text as="span">{t("total")}</Text>
          <Text as="span">{`${formatAmount(order.total, 2)}€`}</Text>
        </div>
      </CardContent>
      <CardFooter className="mt-auto justify-end px-3">
        {isPending ? (
          <Loader className="my-2 size-4" />
        ) : (
          <>
            {order.status === OrderStatus.OPEN && (
              <div className="flex grow justify-between gap-2">
                <Button
                  className="grow"
                  onClick={() =>
                    transition(
                      OrderStatus.REJECTED,
                      tActions("rejectLoading"),
                      tActions("rejected")
                    )
                  }
                  size="sm"
                  variant="outline"
                >
                  <X className="text-destructive" />
                  {t("reject")}
                </Button>
                <Button
                  className="grow"
                  onClick={() =>
                    transition(
                      OrderStatus.ACCEPTED,
                      tActions("acceptLoading"),
                      tActions("accepted")
                    )
                  }
                  size="sm"
                  variant="outline"
                >
                  <Check className="text-success" />
                  {t("accept")}
                </Button>
              </div>
            )}
            {order.status === OrderStatus.ACCEPTED && (
              <Button
                className="grow"
                onClick={() =>
                  transition(OrderStatus.CLOSED, tActions("closeLoading"), tActions("closed"))
                }
                size="sm"
                variant="outline"
              >
                <CheckCheck className="text-highlighted" />
                {t("complete")}
              </Button>
            )}
          </>
        )}
      </CardFooter>
    </Card>
  )
}

export { OrderAdminCard }
