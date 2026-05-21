import { ItemQuantityUnit } from "@/generated/prisma/browser"

export const ITEM_ATTRIBUTE_KEYS = [
  "excise",
  "maxOrderWeight",
  "minOrderWeight",
  "packagingSize",
  "vat",
] as const

export type ItemAttributeKey = (typeof ITEM_ATTRIBUTE_KEYS)[number]

export const ITEM_ATTRIBUTE_DEFAULT_VALUES: Record<ItemAttributeKey, null | number> = {
  excise: null,
  maxOrderWeight: null,
  minOrderWeight: null,
  packagingSize: 1,
  vat: null,
}

export type ItemQuantityUnitConfig = {
  decimals: number
  defaultMin: number
  inputMode: "decimal" | "numeric"
  precision: number
  step: number
  symbol: string
}

export const ITEM_QUANTITY_UNIT_CONFIG: Record<ItemQuantityUnit, ItemQuantityUnitConfig> = {
  [ItemQuantityUnit.KG]: {
    decimals: 2,
    defaultMin: 0.1,
    inputMode: "decimal",
    precision: 0.01,
    step: 0.01,
    symbol: "kg",
  },
  [ItemQuantityUnit.PIECE]: {
    decimals: 0,
    defaultMin: 1,
    inputMode: "numeric",
    precision: 1,
    step: 1,
    symbol: "",
  },
}
