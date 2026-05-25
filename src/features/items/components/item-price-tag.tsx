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
  if (price && effectivePrice) {
    const cfg = ITEM_QUANTITY_UNIT_CONFIG[quantityUnit]
    const pieceWeight = weightPerPiece && weightPerPiece > 0 ? weightPerPiece : 1
    const packagePrice = price * pieceWeight * packagingSize
    const packageEffectivePrice = effectivePrice * pieceWeight * packagingSize
    const hasPieceWeight = pieceWeight !== 1
    const unitSuffix = !hasPieceWeight && cfg.symbol ? ` /${cfg.symbol}` : ""
    const textVariants = {
      lg: { effectivePrice: "lead", oldPrice: "lead", vat: "helper" },
      sm: { effectivePrice: "body", oldPrice: "helper", vat: "info" },
    } as const
    const textVariant = textVariants[size]
    return (
      <div className={cn("flex items-baseline justify-between gap-2", className)}>
        <Text className="leading-none line-through" tone="muted" variant={textVariant.oldPrice}>
          {discount ? `${formatCurrency(packagePrice)}${unitSuffix}` : ""}
        </Text>
        <div
          className={cn("flex flex-col items-end", {
            "gap-1.5": size === "sm",
            "gap-2.5": size === "lg",
          })}
        >
          <Text
            className={cn("leading-none", { "font-semibold": size === "sm" })}
            variant={textVariant.effectivePrice}
          >
            {`${formatCurrency(packageEffectivePrice)}${unitSuffix}`}
          </Text>
          {!!vat && (
            <Text
              className="text-highlighted leading-none font-medium"
              tone="muted"
              variant={textVariant.vat}
            >
              {`+${formatAmount(vat, 0)}% iva`}
            </Text>
          )}
        </div>
      </div>
    )
  }
  return null
}

export { ItemPriceTag }
