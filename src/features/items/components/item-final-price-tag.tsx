"use client"

import { Text } from "@/components/ui/text"
import { formatAmount } from "@/utils/format.utils"
import { safeNumber } from "@/utils/safety.utils"

type ItemFinalPriceTagProps = {
  effectivePrice: number | null
  quantity: number
  vat: number | null
}

function ItemFinalPriceTag({ effectivePrice, quantity, vat }: ItemFinalPriceTagProps) {
  const subtotal = effectivePrice ? effectivePrice * quantity * (1 + safeNumber(vat) / 100) : null

  if (effectivePrice && subtotal) {
    return (
      <div className="ml-auto flex flex-col items-end gap-1">
        <Text className="text-right" tone="muted" variant="helper">
          {`${quantity} × ${formatAmount(effectivePrice, 2)}€`}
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
