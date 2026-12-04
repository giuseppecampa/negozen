import { MAX_CART_ITEM_QUANTITY } from "@/features/cart/schema"
import { Item, ItemQuantityUnit, TenantPriceDisplay } from "@/generated/prisma/browser"
import { formatAmount } from "@/utils/format.utils"

import {
  ITEM_ATTRIBUTE_DEFAULT_VALUES,
  ITEM_ATTRIBUTE_KEYS,
  ITEM_QUANTITY_UNIT_CONFIG,
  ItemAttributeKey,
} from "./constants"
import { LineBreakdown, LineBreakdownInput } from "./types"

export function isItemAttributeKey(value: string): value is ItemAttributeKey {
  return (ITEM_ATTRIBUTE_KEYS as readonly string[]).includes(value)
}

export function isItemAttributeEnabled(enabledAttributes: string[], key: ItemAttributeKey) {
  return enabledAttributes.includes(key)
}

export function getItemPriceUnit(
  item: Pick<Item, "quantityUnit" | "weightPerPiece">
): ItemQuantityUnit {
  if (item.weightPerPiece && item.weightPerPiece > 0) return ItemQuantityUnit.KG
  return item.quantityUnit
}

export function isUnitPriceDisplayed(
  item: Pick<Item, "packagingSize" | "weightPerPiece">,
  priceDisplay: TenantPriceDisplay
) {
  const hasPieceWeight = !!item.weightPerPiece && item.weightPerPiece > 0
  return priceDisplay === TenantPriceDisplay.UNIT && item.packagingSize > 1 && !hasPieceWeight
}

export function getItemQuantityConstraints(
  item: Pick<Item, "quantityUnit" | "minOrderWeight" | "maxOrderWeight">
) {
  const cfg = ITEM_QUANTITY_UNIT_CONFIG[item.quantityUnit]
  return cfg.inputMode === "decimal"
    ? {
        max: item.maxOrderWeight ?? MAX_CART_ITEM_QUANTITY,
        min: item.minOrderWeight ?? cfg.defaultMin,
        step: cfg.step,
      }
    : {
        max: MAX_CART_ITEM_QUANTITY,
        min: cfg.defaultMin,
        step: cfg.step,
      }
}

export function formatItemQuantity(quantity: number, quantityUnit: ItemQuantityUnit) {
  const cfg = ITEM_QUANTITY_UNIT_CONFIG[quantityUnit]
  const formatted = formatAmount(quantity, cfg.decimals)
  return cfg.symbol ? `${formatted} ${cfg.symbol}` : formatted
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

export function applyQuantityUnitConstraints<
  T extends {
    maxOrderWeight?: null | number
    minOrderWeight?: null | number
    packagingSize?: number
    quantityUnit?: ItemQuantityUnit
    weightPerPiece?: null | number
  },
>(data: T): T {
  const cfg = ITEM_QUANTITY_UNIT_CONFIG[data.quantityUnit ?? ItemQuantityUnit.PIECE]
  if (cfg.inputMode === "decimal") return { ...data, packagingSize: 1, weightPerPiece: null }
  return { ...data, maxOrderWeight: null, minOrderWeight: null }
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

export function computeLineBreakdown(input: LineBreakdownInput): LineBreakdown {
  const hasPieceWeight =
    input.quantityUnit === ItemQuantityUnit.PIECE &&
    !!input.weightPerPiece &&
    input.weightPerPiece > 0
  const weightPerPiece = hasPieceWeight ? (input.weightPerPiece as number) : 1
  const unitPrice = input.price ?? 0
  const price = unitPrice * weightPerPiece
  const discount = input.discount ?? null
  const excise = input.excise ?? null
  const vat = input.vat ?? null
  const packagingSize = input.packagingSize ?? 1
  const quantity = input.quantity
  const quantityUnit = input.quantityUnit

  const effectivePrice = discount ? price * (1 - discount / 100) : price
  const discountAmount = price - effectivePrice
  const exciseAmount = excise ?? 0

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
    hasPieceWeight,
    hasVat: !!vat && vat > 0,
    packageBasePrice,
    packageEffectivePrice,
    packageExciseAmount,
    packagePreTaxPrice,
    packagingSize,
    preTaxLine,
    price,
    quantity,
    quantityUnit,
    unitPrice,
    vat,
    vatAmount,
    weightPerPiece,
  }
}
