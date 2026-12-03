import { useTranslations } from "next-intl"

import { Badge } from "@/components/ui/badge"
import { Text } from "@/components/ui/text"
import { ITEM_QUANTITY_UNIT_CONFIG } from "@/features/items/constants"
import { ItemQuantityUnit } from "@/generated/prisma/browser"
import { formatAmount, formatCurrency } from "@/utils/format.utils"
import { cn } from "@/utils/tailwind.utils"

type ItemPriceTagProps = {
  className?: string
  discount: null | number
  effectivePrice: null | number
  packagingSize: number
  price: null | number
  quantityUnit: ItemQuantityUnit
  size?: "lg" | "sm"
  vat: null | number
  weightPerPiece: null | number
}

function ItemPriceTag({
  className,
  discount,
  effectivePrice,
  packagingSize,
  price,
  quantityUnit,
  size = "sm",
  vat,
  weightPerPiece,
}: ItemPriceTagProps) {
  const t = useTranslations("features.items.ItemPriceTag")
  if (price && effectivePrice) {
    const hasPieceWeight = !!weightPerPiece && weightPerPiece > 0
    const cfg = ITEM_QUANTITY_UNIT_CONFIG[hasPieceWeight ? ItemQuantityUnit.KG : quantityUnit]
    const packagePrice = hasPieceWeight ? price : price * packagingSize
    const packageEffectivePrice = hasPieceWeight ? effectivePrice : effectivePrice * packagingSize
    const unitSymbol = cfg.symbol || (packagingSize > 1 ? t("packageSymbol") : "")
    const unitSuffix = unitSymbol ? `/${unitSymbol}` : ""
    const textVariants = {
      lg: { effectivePrice: "lead", oldPrice: "helper", vat: "helper" },
      sm: { effectivePrice: "body", oldPrice: "info", vat: "info" },
    } as const
    const textVariant = textVariants[size]
    return (
      <div
        className={cn(
          "flex flex-col items-stretch",
          { "gap-0.5": size === "sm", "gap-1": size === "lg" },
          className
        )}
      >
        {!!discount && (
          <Text className="leading-none line-through" tone="muted" variant={textVariant.oldPrice}>
            {`${formatCurrency(packagePrice)}${unitSuffix}`}
          </Text>
        )}
        <div className="flex items-center justify-between gap-2">
          <Text
            className={cn("leading-none", { "font-semibold": size === "sm" })}
            variant={textVariant.effectivePrice}
          >
            {`${formatCurrency(packageEffectivePrice)}${unitSuffix}`}
          </Text>
          {!!vat && (
            <Badge
              size={size === "lg" ? "sm" : "default"}
              variant="secondary"
            >{`+${formatAmount(vat, 0)}% iva`}</Badge>
          )}
        </div>
      </div>
    )
  }
  return null
}

export { ItemPriceTag }
