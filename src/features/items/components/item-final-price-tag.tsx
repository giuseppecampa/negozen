"use client"

import { Text } from "@/components/ui/text"
import { Item } from "@/generated/prisma/browser"
import { formatAmount } from "@/utils/format.utils"
import { safeNumber } from "@/utils/safety.utils"

type ItemFinalPriceTagProps = {
  item: Item
  quantity: number
}

function ItemFinalPriceTag({ item, quantity }: ItemFinalPriceTagProps) {
  const subtotal = item.effectivePrice
    ? item.effectivePrice * quantity * (1 + safeNumber(item.vat) / 100)
    : null

  if (item.effectivePrice && subtotal) {
    return (
      <div className="ml-auto flex flex-col items-end gap-1">
        <Text className="leading-none" tone="muted" variant="helper">
          {`${quantity} × ${formatAmount(item.effectivePrice, 2)}€`}
          {item.vat && (
            <Text as="span" className="leading-none font-medium" tone="muted">
              {` +${formatAmount(item.vat, 0)}% iva`}
            </Text>
          )}
          {" = "}
          <Text
            as="span"
            className="text-primary font-medium"
          >{`${formatAmount(subtotal, 2)}€`}</Text>
        </Text>
      </div>
    )
  }

  return null
}

export { ItemFinalPriceTag }
