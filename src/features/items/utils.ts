import { safeNumber } from "@/utils/safety.utils"

import { LineBreakdown, LineBreakdownInput } from "./types"

const LOCALE = "it-IT"

export function normalizeName(value: string): string {
  return value.trim().replace(/\s+/g, " ")
}

export function normalizeTitleCase(value: string): string {
  const cleaned = normalizeName(value).toLocaleLowerCase(LOCALE)
  if (cleaned) {
    return cleaned
      .split(" ")
      .map((word) => (word ? word[0].toLocaleUpperCase(LOCALE) + word.slice(1) : word))
      .join(" ")
  }
  return cleaned
}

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
