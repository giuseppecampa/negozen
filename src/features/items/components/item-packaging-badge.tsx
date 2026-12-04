"use client"

import { useTranslations } from "next-intl"
import { ComponentProps } from "react"

import { Badge } from "@/components/ui/badge"
import { Text } from "@/components/ui/text"
import { Item } from "@/generated/prisma/browser"
import { formatAmount } from "@/utils/format.utils"

type ItemPackagingBadgeProps = {
  item: Pick<Item, "effectivePrice" | "packagingSize" | "weightPerPiece">
} & Omit<ComponentProps<typeof Badge>, "children">

function ItemPackagingBadge({ item, ...badgeProps }: ItemPackagingBadgeProps) {
  const t = useTranslations("features.items.ItemCard")
  if (item.packagingSize <= 1) return null
  return (
    <Badge {...badgeProps}>
      {t.rich("packagingHint", {
        count: item.packagingSize,
        packagePrice: item.effectivePrice
          ? formatAmount(item.effectivePrice * item.packagingSize, 2)
          : "",
        priced: item.effectivePrice && !item.weightPerPiece ? "yes" : "no",
        unit: (chunks) => <Text as="span">{chunks}</Text>,
        unitPrice: item.effectivePrice ? formatAmount(item.effectivePrice, 2) : "",
      })}
    </Badge>
  )
}

export { ItemPackagingBadge }
