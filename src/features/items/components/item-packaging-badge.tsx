"use client"

import { useTranslations } from "next-intl"
import { ComponentProps } from "react"

import { Badge } from "@/components/ui/badge"
import { Text } from "@/components/ui/text"
import { isUnitPriceDisplayed } from "@/features/items/utils"
import { Item } from "@/generated/prisma/browser"
import { useTenantProvider } from "@/providers/tenant.provider"
import { formatAmount } from "@/utils/format.utils"
import { cn } from "@/utils/tailwind.utils"

type ItemPackagingBadgeProps = {
  item: Pick<Item, "effectivePrice" | "packagingSize" | "quantityUnit" | "weightPerPiece">
} & Omit<ComponentProps<typeof Badge>, "children">

function ItemPackagingBadge({ className, item, ...badgeProps }: ItemPackagingBadgeProps) {
  const t = useTranslations("features.items.ItemCard")
  const { priceDisplay } = useTenantProvider()
  if (item.packagingSize <= 1) return null
  const isPriced = !!item.effectivePrice && !item.weightPerPiece
  const hintKey =
    isPriced && isUnitPriceDisplayed(item, priceDisplay) ? "packageTotalHint" : "packagingHint"
  return (
    <Badge className={cn("flex-wrap rounded-md whitespace-normal", className)} {...badgeProps}>
      {t.rich(hintKey, {
        count: item.packagingSize,
        packagePrice: item.effectivePrice
          ? formatAmount(item.effectivePrice * item.packagingSize, 2)
          : "",
        priced: isPriced ? "yes" : "no",
        quantityUnit: item.quantityUnit,
        unit: (chunks) => (
          <Text as="span" className="whitespace-nowrap">
            {chunks}
          </Text>
        ),
        unitPrice: item.effectivePrice ? formatAmount(item.effectivePrice, 2) : "",
      })}
    </Badge>
  )
}

export { ItemPackagingBadge }
