"use client"

import { useTranslations } from "next-intl"
import { ComponentProps } from "react"

import { Badge } from "@/components/ui/badge"
import { Text } from "@/components/ui/text"
import { ITEM_QUANTITY_UNIT_CONFIG } from "@/features/items/constants"
import { getItemPriceUnit } from "@/features/items/utils"
import { Item } from "@/generated/prisma/browser"
import { formatAmount } from "@/utils/format.utils"

type ItemWeightPerPieceBadgeProps = {
  item: Pick<Item, "effectivePrice" | "quantityUnit" | "weightPerPiece">
} & Omit<ComponentProps<typeof Badge>, "children">

function ItemWeightPerPieceBadge({ item, ...badgeProps }: ItemWeightPerPieceBadgeProps) {
  const t = useTranslations("features.items.ItemCard")
  if (!item.weightPerPiece || item.weightPerPiece <= 0) return null
  return (
    <Badge {...badgeProps}>
      {t.rich("weightPerPieceHint", {
        priced: item.effectivePrice ? "yes" : "no",
        unit: (chunks) => <Text as="span">{chunks}</Text>,
        unitPrice: item.effectivePrice ? formatAmount(item.effectivePrice, 2) : "",
        weightPerPiece: formatAmount(item.weightPerPiece, 2),
        wUnit: ITEM_QUANTITY_UNIT_CONFIG[getItemPriceUnit(item)].symbol,
      })}
    </Badge>
  )
}

export { ItemWeightPerPieceBadge }
