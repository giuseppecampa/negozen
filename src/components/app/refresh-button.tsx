"use client"

import { RefreshCw } from "lucide-react"
import { useTranslations } from "next-intl"
import { useTransition } from "react"

import { Button } from "@/components/ui/button"
import { useTenantRouter } from "@/i18n/tenant-navigation"
import { cn } from "@/utils/tailwind.utils"

function RefreshButton() {
  const t = useTranslations("components.RefreshButton")
  const router = useTenantRouter()
  const [isPending, startTransition] = useTransition()
  return (
    <Button
      className="bg-card"
      disabled={isPending}
      onClick={() => startTransition(router.refresh)}
      size="icon"
      variant="outline"
    >
      <RefreshCw className={cn({ "animate-spin": isPending })} />
      <span className="sr-only">{t("trigger")}</span>
    </Button>
  )
}

export { RefreshButton }
