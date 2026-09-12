"use client"

import { ChevronDown, CircleCheck, CircleX, Download, Phone } from "lucide-react"
import { useFormatter, useTranslations } from "next-intl"
import { useState } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Image } from "@/components/ui/image"
import { Text } from "@/components/ui/text"
import { WhatsAppLink } from "@/components/ui/whatsapp-link"
import { TENANT_ROUTES } from "@/constants/routes.constants"
import { ItemPriceBreakdown } from "@/features/items/components/item-price-breakdown"
import { updateOrderStatus } from "@/features/orders/actions"
import { openOrderPdf } from "@/features/orders/pdf.client"
import { Order } from "@/features/orders/types"
import { OrderStatus } from "@/generated/prisma/enums"
import { TenantLink, useTenantRouter } from "@/i18n/tenant-navigation"
import { getUserDisplayName } from "@/lib/utils/user.utils"
import { dialog } from "@/services/dialog.service"
import { overlay } from "@/services/overlay.service"
import { checkActionResult } from "@/utils/action.client.utils"
import { formatAmount } from "@/utils/format.utils"
import { cn } from "@/utils/tailwind.utils"

import { OrderStatusBadge } from "./order-status-badge"

type OrderAdminCardProps = {
  defaultOpen: boolean
  order: Order
}

function OrderAdminCard({ defaultOpen, order }: OrderAdminCardProps) {
  const t = useTranslations("features.orders.OrderAdminCard")
  const tActions = useTranslations("actions.orders")
  const tEmail = useTranslations("emails.newOrder")
  const tStatus = useTranslations("enums.OrderStatus")
  const tBreakdown = useTranslations("features.items.ItemPriceBreakdown")
  const format = useFormatter()
  const router = useTenantRouter()
  const [itemsOpen, setItemsOpen] = useState(defaultOpen)

  function handleDownloadPdf() {
    overlay.run(() =>
      toast.promise(
        openOrderPdf({
          customerName: getUserDisplayName(order.customer),
          order,
          t: tEmail,
          tBreakdown,
          tStatus,
        }),
        {
          error: t("downloadPdfError"),
          loading: t("downloadPdfLoading"),
          success: t("downloadPdfSuccess"),
        }
      )
    )
  }

  async function changeStatus(nextStatus: OrderStatus, loading: string, success: string) {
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
    overlay.run(() => {
      toast.promise(
        updateOrderStatus(order.id, nextStatus).catch(() => {}),
        {
          error: (error) => error.message,
          loading,
          success: (result) => {
            checkActionResult(result)
            if (nextStatus === OrderStatus.REJECTED || nextStatus === OrderStatus.CLOSED) {
              window.scrollTo({ behavior: "smooth", top: 0 })
            }
            router.refresh()
            return success
          },
        }
      )
    })
  }

  return (
    <Card className="gap-3 py-3">
      <CardHeader className="flex flex-col gap-3 px-3">
        <div className="flex w-full items-start justify-between gap-2">
          <CardTitle className="text-base">{format.dateTime(order.createdAt, "long")}</CardTitle>
          <OrderStatusBadge status={order.status} />
        </div>
        <div className="flex w-full items-center gap-3">
          <WhatsAppLink
            message={t("whatsappTemplate", {
              date: format.dateTime(order.createdAt, "long"),
              name: order.customer.name?.trim() || getUserDisplayName(order.customer),
            })}
            phoneNumber={order.customer.phoneNumber}
          />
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
        <div className="flex items-center justify-between gap-2">
          <Button onClick={handleDownloadPdf} size="sm" variant="outline">
            <Download />
            {t("downloadPdf")}
          </Button>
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
                    <TenantLink href={TENANT_ROUTES.ADMIN_ITEM(line.itemId)}>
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
                        quantityUnit={line.quantityUnit}
                        vat={line.vat}
                        weightPerPiece={line.weightPerPiece}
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
        {order.status === OrderStatus.OPEN && (
          <div className="flex grow justify-between gap-2">
            <Button
              className="grow"
              onClick={() => {
                changeStatus(OrderStatus.REJECTED, tActions("rejectLoading"), tActions("rejected"))
              }}
              size="sm"
              variant="outline"
            >
              <CircleX className="text-destructive size-4.5" />
              {t("reject")}
            </Button>
            <Button
              className="grow"
              onClick={() => {
                changeStatus(OrderStatus.ACCEPTED, tActions("acceptLoading"), tActions("accepted"))
              }}
              size="sm"
              variant="outline"
            >
              <CircleCheck className="text-success size-4.5" />
              {t("accept")}
            </Button>
          </div>
        )}
        {order.status === OrderStatus.ACCEPTED && (
          <Button
            className="grow"
            onClick={() => {
              changeStatus(OrderStatus.CLOSED, tActions("closeLoading"), tActions("closed"))
            }}
            size="sm"
            variant="outline"
          >
            <CircleCheck className="text-highlighted size-4.5" />
            {t("complete")}
          </Button>
        )}
      </CardFooter>
    </Card>
  )
}

export { OrderAdminCard }
