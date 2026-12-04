import { ItemQuantityUnit } from "@/generated/prisma/browser"

export const ITEM_DEFAULT_CATEGORY = "uncategorized"

export const ITEM_DEFAULT_BRAND = "unbranded"

export const ITEM_ATTRIBUTE_KEYS = [
  "excise",
  "maxOrderWeight",
  "minOrderWeight",
  "packagingSize",
  "vat",
  "weightPerPiece",
] as const

export type ItemAttributeKey = (typeof ITEM_ATTRIBUTE_KEYS)[number]

export const ITEM_ATTRIBUTE_DEFAULT_VALUES: Record<ItemAttributeKey, null | number> = {
  excise: null,
  maxOrderWeight: null,
  minOrderWeight: null,
  packagingSize: 1,
  vat: null,
  weightPerPiece: null,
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
  [ItemQuantityUnit.BOTTLE]: {
    decimals: 0,
    defaultMin: 1,
    inputMode: "numeric",
    precision: 1,
    step: 1,
    symbol: "",
  },
  [ItemQuantityUnit.KG]: {
    decimals: 1,
    defaultMin: 0.1,
    inputMode: "decimal",
    precision: 0.1,
    step: 0.1,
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
