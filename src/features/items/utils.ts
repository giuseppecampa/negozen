import { safeNumber } from "@/utils/safety.utils"

import { LineBreakdown, LineBreakdownInput } from "./types"

export function computeLineBreakdown(input: LineBreakdownInput): LineBreakdown {
  const price = safeNumber(input.price)
  const discount = input.discount ?? null
  const excise = input.excise ?? null
  const vat = input.vat ?? null
  const packagingSize = safeNumber(input.packagingSize, 1)
  const quantity = safeNumber(input.quantity)

  const effectivePrice = discount ? price * (1 - discount / 100) : price
  const discountAmount = price - effectivePrice
  const exciseAmount = safeNumber(excise)

  const packageBasePrice = price * packagingSize
  const packageEffectivePrice = effectivePrice * packagingSize
  const packageExciseAmount = exciseAmount * packagingSize
  const packagePreTaxPrice = packageEffectivePrice + packageExciseAmount

  const preTaxLine = packagePreTaxPrice * quantity
  const vatAmount = vat ? (preTaxLine * vat) / 100 : 0
  const finalPrice = preTaxLine + vatAmount

  return {
    discount,
    discountAmount,
    effectivePrice,
    excise,
    exciseAmount,
    finalPrice,
    hasDiscount: !!discount,
    hasExcise: !!excise && excise > 0,
    hasVat: !!vat && vat > 0,
    packageBasePrice,
    packageEffectivePrice,
    packageExciseAmount,
    packagePreTaxPrice,
    packagingSize,
    preTaxLine,
    price,
    quantity,
    vat,
    vatAmount,
  }
}
