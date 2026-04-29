"use client"

import { Check, X } from "lucide-react"
import { useFormatter, useTranslations } from "next-intl"
import { useTransition } from "react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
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

const STATUS_VARIANTS: Record<OrderStatus, "default" | "destructive" | "highlighted" | "success"> =
  {
    ACCEPTED: "success",
    CLOSED: "default",
    OPEN: "highlighted",
    REJECTED: "destructive",
  }

function OrderAdminCard({ order }: { order: Order }) {
  const t = useTranslations("features.orders.OrderAdminCard")
  const tStatus = useTranslations("enums.OrderStatus")
  const tActions = useTranslations("actions.orders")
  const format = useFormatter()
  const router = useTenantRouter()
  const [isPending, startTransition] = useTransition()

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
    <Card className="gap-4 py-4">
      <CardHeader className="px-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-col gap-1">
            <CardTitle className="text-base font-medium">
              {getUserDisplayName(order.customer)}
            </CardTitle>
            <a
              className="hover:text-highlighted text-muted-foreground w-fit font-mono text-xs transition-colors"
              href={`tel:${order.customer.phoneNumber}`}
            >
              {order.customer.phoneNumber.split("+39").join("+39 ")}
            </a>
          </div>
          <Badge variant={STATUS_VARIANTS[order.status]}>{tStatus(order.status)}</Badge>
        </div>
        <div className="flex items-center justify-between gap-2">
          <Text tone="muted" variant="helper">
            {format.dateTime(order.createdAt, "short")}
          </Text>
          <Text tone="muted" variant="helper">
            {t("itemsCount", { count: order.items.length })}
          </Text>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 px-4">
        <ul className="flex flex-col gap-1.5">
          {order.items.map((item) => (
            <li className="flex items-start justify-between gap-3" key={item.id}>
              <Text as="span" className="flex-1" variant="body">
                {item.itemName}
              </Text>
              <Text as="span" className="whitespace-nowrap" tone="muted" variant="body">
                {`${item.quantity} × ${formatAmount(item.unitPrice, 2)}€`}
              </Text>
              <Text as="span" className="w-20 text-right" variant="body">
                {`${formatAmount(item.subtotal, 2)}€`}
              </Text>
            </li>
          ))}
        </ul>
        <div className="flex items-center justify-between border-t pt-3">
          <Text as="span">{t("total")}</Text>
          <Text as="span">{`${formatAmount(order.total, 2)}€`}</Text>
        </div>
      </CardContent>
      <CardFooter className="justify-end gap-2 px-4">
        {isPending ? (
          <Loader className="my-2 size-4" />
        ) : (
          <>
            {order.status === OrderStatus.OPEN && (
              <>
                <Button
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
              </>
            )}
            {order.status === OrderStatus.ACCEPTED && (
              <Button
                onClick={() =>
                  transition(OrderStatus.CLOSED, tActions("closeLoading"), tActions("closed"))
                }
                size="sm"
                variant="outline"
              >
                <Check className="text-success" />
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
