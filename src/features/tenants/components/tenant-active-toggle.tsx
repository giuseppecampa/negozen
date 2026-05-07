"use client"

import { Circle, Power } from "lucide-react"
import { useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"
import { setTenantIsActive } from "@/features/tenants/actions"
import { useActionTransition } from "@/hooks/use-action-transition"
import { dialog } from "@/services/dialog.service"
import { cn } from "@/utils/tailwind.utils"

type TenantActiveToggleProps = {
  isActive: boolean
  tenantId: string
}

export function TenantActiveToggle({ isActive, tenantId }: TenantActiveToggleProps) {
  const t = useTranslations("features.tenants.TenantActiveToggle")
  const tActions = useTranslations("actions.tenants")
  const { isPending, run } = useActionTransition()

  async function handleClick() {
    const confirmed = await dialog.confirm({
      description: isActive ? t("confirmDeactivateDescription") : t("confirmActivateDescription"),
      title: isActive ? t("confirmDeactivateTitle") : t("confirmActivateTitle"),
    })
    if (confirmed) {
      run(() => setTenantIsActive(tenantId, !isActive), {
        loading: isActive ? tActions("deactivateLoading") : tActions("activateLoading"),
        success: isActive ? tActions("deactivated") : tActions("activated"),
      })
    }
  }

  return (
    <Button
      className={cn(isActive ? "text-success" : "text-muted-foreground")}
      disabled={isPending}
      onClick={handleClick}
      size="icon"
      variant="outline"
    >
      {isActive ? <Circle fill="currentColor" /> : <Power />}
    </Button>
  )
}
