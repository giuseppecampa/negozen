"use client"

import { useTranslations } from "next-intl"
import { useState, useTransition } from "react"
import { toast } from "sonner"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Text } from "@/components/ui/text"
import { setTenantPriceDisplay } from "@/features/tenants/actions"
import { TenantPriceDisplay } from "@/generated/prisma/browser"
import { checkActionResult } from "@/utils/action.client.utils"

type TenantPriceDisplayCardProps = {
  priceDisplay: TenantPriceDisplay
  tenantId: string
}

function TenantPriceDisplayCard({ priceDisplay, tenantId }: TenantPriceDisplayCardProps) {
  const t = useTranslations("features.tenants.TenantPriceDisplayCard")

  const [current, setCurrent] = useState(priceDisplay)
  const [isPending, startTransition] = useTransition()

  function handleToggle(isUnit: boolean) {
    const prev = current
    const next = isUnit ? TenantPriceDisplay.UNIT : TenantPriceDisplay.PACKAGE
    setCurrent(next)

    startTransition(async () => {
      try {
        const result = await setTenantPriceDisplay(tenantId, next)
        checkActionResult(result)
      } catch (error) {
        setCurrent(prev)
        toast.error(error instanceof Error ? error.message : String(error))
      }
    })
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
        <CardDescription>{t("description")}</CardDescription>
      </CardHeader>
      <CardContent className="flex items-center gap-4">
        <Switch
          checked={current === TenantPriceDisplay.UNIT}
          disabled={isPending}
          onCheckedChange={handleToggle}
        />
        <Text>{t("unit")}</Text>
      </CardContent>
    </Card>
  )
}

export { TenantPriceDisplayCard }
