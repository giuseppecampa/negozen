"use client"

import { RotateCcw } from "lucide-react"
import { useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"
import { resetCartFromOrder } from "@/features/cart/actions"
import { useActionTransition } from "@/hooks/use-action-transition"
import { useCartProvider } from "@/providers/cart.provider"
import { dialog } from "@/services/dialog.service"

function RecreateCartButton({ orderId }: { orderId: string }) {
  const { totalQuantity } = useCartProvider()
  const { isPending, run } = useActionTransition()
  const t = useTranslations("features.orders.RecreateCartButton")
  const tActions = useTranslations("actions.cart")

  async function handleClick() {
    if (totalQuantity > 0) {
      const confirmed = await dialog.confirm({
        description: t("confirmDescription"),
        title: t("confirmTitle"),
        titleCancel: t("confirmCancel"),
        titleConfirm: t("confirmConfirm"),
      })
      if (!confirmed) return
    }
    run(() => resetCartFromOrder(orderId), {
      loading: tActions("recreateLoading"),
      redirect: true,
      success: tActions("recreated"),
    })
  }

  return (
    <Button disabled={isPending} onClick={handleClick} size="sm">
      <RotateCcw />
      {t("trigger")}
    </Button>
  )
}

export { RecreateCartButton }
