"use client"

import { RefreshCw } from "lucide-react"
import { useTranslations } from "next-intl"
import { useEffect, useRef, useTransition } from "react"

import { Button } from "@/components/ui/button"
import { useTenantRouter } from "@/i18n/tenant-navigation"
import { cn } from "@/utils/tailwind.utils"

function AppRefreshButton({ withLabel }: { withLabel?: boolean }) {
  const t = useTranslations("components.RefreshButton")
  const router = useTenantRouter()
  const wasPending = useRef(false)
  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    if (wasPending.current && !isPending) {
      window.scrollTo({ behavior: "smooth", top: 0 })
    }
    wasPending.current = isPending
  }, [isPending])

  return (
    <Button
      className={cn("bg-card", { "grow sm:flex-0": withLabel })}
      disabled={isPending}
      onClick={() => startTransition(router.refresh)}
      size={withLabel ? "default" : "icon"}
      variant="outline"
    >
      <RefreshCw className={cn({ "animate-spin": isPending })} />
      {withLabel ? t("label") : <span className="sr-only">{t("label")}</span>}
    </Button>
  )
}

export { AppRefreshButton }
