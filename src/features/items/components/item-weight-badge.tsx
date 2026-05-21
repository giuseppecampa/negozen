"use client"

import { Weight } from "lucide-react"
import { useTranslations } from "next-intl"

import { Badge } from "@/components/ui/badge"
import { isItemAttributeEnabled } from "@/features/items/utils"
import { useTenantProvider } from "@/providers/tenant.provider"
import { formatAmount } from "@/utils/format.utils"
import { cn } from "@/utils/tailwind.utils"

type ItemWeightBadgeProps = {
  className?: string
  maxOrderWeight: null | number
  minOrderWeight: null | number
}

function ItemWeightBadge({ className, maxOrderWeight, minOrderWeight }: ItemWeightBadgeProps) {
  const t = useTranslations("features.items.ItemWeightBadge")
  const { enabledAttributes } = useTenantProvider()

  if (
    !isItemAttributeEnabled(enabledAttributes, "minOrderWeight") &&
    !isItemAttributeEnabled(enabledAttributes, "maxOrderWeight")
  ) {
    return null
  }

  const hasMin = minOrderWeight && minOrderWeight > 0
  const hasMax = maxOrderWeight && maxOrderWeight > 0

  if (!hasMin && !hasMax) return null

  const label =
    hasMin && hasMax
      ? t("range", { max: formatAmount(maxOrderWeight, 2), min: formatAmount(minOrderWeight, 2) })
      : hasMin
        ? t("min", { amount: formatAmount(minOrderWeight, 2) })
        : t("max", { amount: formatAmount(maxOrderWeight, 2) })

  return (
    <Badge
      className={cn("gap-2 rounded-md p-1 whitespace-normal sm:p-2", className)}
      variant="outline"
    >
      <Weight className="shrink-0" />
      {label}
    </Badge>
  )
}

export { ItemWeightBadge }
