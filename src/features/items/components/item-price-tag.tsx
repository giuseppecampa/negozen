import { Text } from "@/components/ui/text"
import { formatAmount } from "@/utils/format.utils"
import { cn } from "@/utils/tailwind.utils"

type ItemPriceTagProps = {
  className?: string
  discount: null | number
  effectivePrice: null | number
  price: null | number
  size?: "lg" | "sm"
}

function ItemPriceTag({
  className,
  discount,
  effectivePrice,
  price,
  size = "sm",
}: ItemPriceTagProps) {
  if (price && effectivePrice) {
    const variant = size === "lg" ? "lead" : "helper"
    return (
      <div className={cn("flex items-baseline justify-between gap-2", className)}>
        <Text className="leading-none line-through" tone="muted" variant={variant}>
          {discount ? `${formatAmount(price, 2)}€` : ""}
        </Text>
        <Text
          className={cn("leading-none", { "font-semibold": size === "sm" })}
          variant={variant}
        >{`${formatAmount(effectivePrice, 2)}€`}</Text>
      </div>
    )
  }
  return null
}

export { ItemPriceTag }
