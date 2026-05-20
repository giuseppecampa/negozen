import { Item } from "@/generated/prisma/client"
import { safeNumber } from "@/utils/safety.utils"

import { ITEM_ATTRIBUTE_DEFAULT_VALUES, ITEM_ATTRIBUTE_KEYS, ItemAttributeKey } from "./constants"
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

export function isItemAttributeKey(value: string): value is ItemAttributeKey {
  return (ITEM_ATTRIBUTE_KEYS as readonly string[]).includes(value)
}

export const itemDefaultValues = Object.fromEntries(
  ITEM_ATTRIBUTE_KEYS.map((key) => [key, ITEM_ATTRIBUTE_DEFAULT_VALUES[key]?.toString() ?? ""])
) as Record<ItemAttributeKey, string>

export function isItemAttributeEnabled(
  enabledAttributes: string[],
  key: ItemAttributeKey
): boolean {
  return enabledAttributes.includes(key)
}

export function stripDisabledItemAttributes<T extends Partial<Record<ItemAttributeKey, unknown>>>(
  enabledAttributes: string[],
  data: T,
  mode: "create" | "update"
): T {
  const enabled = new Set(enabledAttributes.filter(isItemAttributeKey))
  const next = { ...data }
  for (const key of ITEM_ATTRIBUTE_KEYS) {
    if (!enabled.has(key) && key in next) {
      if (mode === "create") {
        next[key] = ITEM_ATTRIBUTE_DEFAULT_VALUES[key] as T[ItemAttributeKey]
      } else {
        delete next[key]
      }
    }
  }
  return next
}

export function normalizeItemForAttributes<T extends Item>(
  item: T,
  enabledAttributes: string[]
): T {
  const enabled = new Set(enabledAttributes.filter(isItemAttributeKey))
  const next = { ...item }
  for (const key of ITEM_ATTRIBUTE_KEYS) {
    if (!enabled.has(key)) {
      ;(next as Record<string, unknown>)[key] = ITEM_ATTRIBUTE_DEFAULT_VALUES[key]
    }
  }
  return next
}
