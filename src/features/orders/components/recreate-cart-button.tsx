"use client"

import { RotateCcw } from "lucide-react"
import { useTranslations } from "next-intl"
import { useTransition } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { resetCartFromOrder } from "@/features/cart/actions"
import { useCartProvider } from "@/providers/cart.provider"
import { dialog } from "@/services/dialog.service"

function RecreateCartButton({ orderId }: { orderId: string }) {
  const { totalQuantity } = useCartProvider()
  const [isPending, startTransition] = useTransition()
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
    startTransition(() => {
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
    <Button disabled={isPending} onClick={handleClick} size="sm">
      <RotateCcw />
      {t("trigger")}
    </Button>
  )
}

export { RecreateCartButton }
