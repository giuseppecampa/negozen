import { Text } from "@/components/ui/text"
import { formatAmount } from "@/utils/format.utils"
import { cn } from "@/utils/tailwind.utils"

type ItemPriceTagProps = {
  className?: string
  discount: null | number
  effectivePrice: null | number
  price: null | number
  size?: "lg" | "sm"
  vat: null | number
}

function ItemPriceTag({
  className,
  discount,
  effectivePrice,
  price,
  size = "sm",
  vat,
}: ItemPriceTagProps) {
  if (price && effectivePrice) {
    const textVariants = {
      lg: { effectivePrice: "lead", oldPrice: "lead", vat: "helper" },
      sm: { effectivePrice: "body", oldPrice: "helper", vat: "info" },
    } as const
    const textVariant = textVariants[size]
    return (
      <div className={cn("flex items-baseline justify-between gap-2", className)}>
        <Text className="leading-none line-through" tone="muted" variant={textVariant.oldPrice}>
          {discount ? `${formatAmount(price, 2)}€` : ""}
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
          >{`${formatAmount(effectivePrice, 2)}€`}</Text>
          {vat && (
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
