"use client"

import { RotateCcw } from "lucide-react"
import { useTranslations } from "next-intl"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { resetCartFromOrder } from "@/features/cart/actions"
import { useCartProvider } from "@/providers/cart.provider"
import { dialog } from "@/services/dialog.service"
import { overlay } from "@/services/overlay.service"

function RecreateCartButton({ orderId }: { orderId: string }) {
  const { totalQuantity } = useCartProvider()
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
    overlay.run(() => {
      toast.promise(
        resetCartFromOrder(orderId).catch(() => {}),
        {
          error: (error) => error.message,
          loading: tActions("recreateLoading"),
          success: tActions("recreated"),
        }
      )
    })
  }

  return (
    <Button onClick={handleClick} size="sm">
      <RotateCcw />
      {t("trigger")}
    </Button>
  )
}

export { RecreateCartButton }
