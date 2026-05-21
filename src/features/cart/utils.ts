import { round } from "lodash"

import { MAX_CART_ITEM_QUANTITY } from "@/features/cart/schema"
import { ITEM_QUANTITY_UNIT_CONFIG } from "@/features/items/constants"
import { getItemQuantityConstraints } from "@/features/items/utils"
import { Item, ItemQuantityUnit } from "@/generated/prisma/browser"

export function normalizeCartItemQuantity(quantity: number, quantityUnit: ItemQuantityUnit) {
  const rounded = round(quantity, ITEM_QUANTITY_UNIT_CONFIG[quantityUnit].decimals)
  return Math.min(MAX_CART_ITEM_QUANTITY, Math.max(0, rounded))
}

export function sanitizeCartItemQuantity(
  item: Pick<Item, "quantityUnit" | "minOrderWeight" | "maxOrderWeight">,
  quantity: number
) {
  const cfg = ITEM_QUANTITY_UNIT_CONFIG[item.quantityUnit]
  const { max, step } = getItemQuantityConstraints(item)
  const rounded = Math.round(quantity / step) * step
  if (cfg.inputMode === "decimal") {
    const weightMin = item.minOrderWeight ?? step
    return Math.min(max, Math.max(weightMin, round(rounded, cfg.decimals)))
  }
  return Math.max(0, Math.floor(rounded))
}
