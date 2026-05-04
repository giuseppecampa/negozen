"use client"

import { Text } from "@/components/ui/text"
import { formatAmount } from "@/utils/format.utils"
import { safeNumber } from "@/utils/safety.utils"

type ItemFinalPriceTagProps = {
  effectivePrice: number | null
  packagingSize?: number | null
  quantity: number
  vat: number | null
}

function ItemFinalPriceTag({
  effectivePrice,
  packagingSize,
  quantity,
  vat,
}: ItemFinalPriceTagProps) {
  const lineUnitPrice = effectivePrice ? effectivePrice * safeNumber(packagingSize, 1) : null
  const subtotal = lineUnitPrice ? lineUnitPrice * quantity * (1 + safeNumber(vat) / 100) : null

  if (lineUnitPrice && subtotal) {
    return (
      <div className="ml-auto flex flex-col items-end gap-1">
        <Text className="text-right" tone="muted" variant="helper">
          {`${quantity} × ${formatAmount(lineUnitPrice, 2)}€`}
          {vat && (
            <Text as="span" className="font-medium" tone="muted">
              {` +${formatAmount(vat, 0)}% iva`}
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
