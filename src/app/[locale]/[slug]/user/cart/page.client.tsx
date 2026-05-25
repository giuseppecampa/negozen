"use client"

import { ArrowRight, MessageCircle } from "lucide-react"
import { useTranslations } from "next-intl"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Heading } from "@/components/ui/heading"
import { Loader } from "@/components/ui/loader"
import { PageShell } from "@/components/ui/page-shell"
import { Text } from "@/components/ui/text"
import { TENANT_ROUTES } from "@/constants/routes.constants"
import { CartItemCard } from "@/features/cart/components/cart-item-card"
import { computeLineBreakdown } from "@/features/items/utils"
import { createOrderFromCart } from "@/features/orders/actions"
import { Item } from "@/generated/prisma/browser"
import { useTenantRouter } from "@/i18n/tenant-navigation"
import { useCartProvider } from "@/providers/cart.provider"
import { dialog } from "@/services/dialog.service"
import { overlay } from "@/services/overlay.service"
import { checkActionResult } from "@/utils/action.client.utils"
import { formatAmount } from "@/utils/format.utils"

type Props = {
  isPendingApproval: boolean
  isTenantMember: boolean
  items: Item[]
}

export default function ({ isPendingApproval, isTenantMember, items }: Props) {
  const t = useTranslations("pages.UserCart")
  const tActions = useTranslations("actions.orders")
  const { items: cartItems, pendingItemIds } = useCartProvider()
  const router = useTenantRouter()

  const isSubmitDisabled = pendingItemIds.size > 0

  const quantityById = new Map(cartItems.map((i) => [i.itemId, i.quantity]))
  const visibleItems = items.filter((item) => (quantityById.get(item.id) ?? 0) > 0)
  const total = visibleItems.reduce(
    (acc, item) =>
      item.available
        ? acc +
          computeLineBreakdown({
            discount: item.discount,
            excise: item.excise,
            packagingSize: item.packagingSize,
            price: item.price,
            quantity: quantityById.get(item.id) ?? 0,
            quantityUnit: item.quantityUnit,
            vat: item.vat,
            weightPerPiece: item.weightPerPiece,
          }).finalPrice
        : acc,
    0
  )

  async function completeOrder() {
    if (isPendingApproval) {
      await dialog.error({
        description: t("pendingApprovalDescription"),
        title: t("pendingApprovalTitle"),
        titleConfirm: t("pendingApprovalConfirm"),
      })
      return
    }
    if (!isTenantMember) {
      const confirmed = await dialog.confirm({
        description: t("approvalRequiredDescription"),
        title: t("approvalRequiredTitle"),
        titleCancel: t("approvalRequiredCancel"),
        titleConfirm: t("approvalRequiredConfirm"),
      })
      if (confirmed) {
        router.push(TENANT_ROUTES.USER_SETTINGS)
      }
      return
    }
    const confirmed = await dialog.confirm({
      description: t("completeOrderDescription"),
      title: t("completeOrderTitle"),
      titleCancel: t("completeOrderCancel"),
      titleConfirm: t("completeOrderConfirm"),
    })
    if (confirmed) {
      overlay.run(() => {
        toast.promise(
          createOrderFromCart().catch(() => {}),
          {
            error: (error) => error.message,
            loading: tActions("createLoading"),
            success: (result) => {
              checkActionResult(result)
              return tActions("created")
            },
          }
        )
      })
    }
  }

  if (visibleItems.length === 0) {
    return (
      <PageShell centered className="gap-4 p-4" offset="header-footer">
        <MessageCircle className="text-muted-foreground size-10" />
        <Text tone="muted" variant="lead">
          {t("empty")}
        </Text>
      </PageShell>
    )
  }

  return (
    <div className="mx-auto flex w-2xl max-w-full flex-col gap-6 p-3">
      <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
        <Heading as="h1">
          {t("total", { amount: isTenantMember ? `${formatAmount(total, 2)}€` : "--" })}
        </Heading>
        <Button
          className="w-full justify-between sm:w-fit"
          disabled={isSubmitDisabled}
          onClick={completeOrder}
        >
          {t("completeOrderButton")}
          {isSubmitDisabled ? <Loader backgroundColor="bg-loader-inverse" /> : <ArrowRight />}
        </Button>
      </div>
      <ul className="flex flex-col gap-3">
        {visibleItems.map((item) => (
          <li className="contents" key={item.id}>
            <CartItemCard item={item} />
          </li>
        ))}
      </ul>
    </div>
  )
}
