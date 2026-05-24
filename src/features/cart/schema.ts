import { useTranslations } from "next-intl"
import z from "zod"

import { ITEM_QUANTITY_UNIT_CONFIG } from "@/features/items/constants"
import { getItemQuantityConstraints } from "@/features/items/utils"
import { Item } from "@/generated/prisma/browser"
import { znum } from "@/utils/input.utils"

export const MAX_CART_ITEM_QUANTITY = 999

export type CartItemQuantityInput = z.input<typeof serverCartItemQuantitySchema>
export type CartItemQuantityOutput = z.output<typeof serverCartItemQuantitySchema>

export const serverCartItemQuantitySchema = z.object({
  itemId: z.string().min(1),
  quantity: z.number().min(0).max(MAX_CART_ITEM_QUANTITY).multipleOf(0.01),
})

export function clientCartItemQuantitySchema(
  item: Pick<Item, "quantityUnit" | "minOrderWeight" | "maxOrderWeight">,
  t: ReturnType<typeof useTranslations<"features.items.schema.quantity">>
) {
  const cfg = ITEM_QUANTITY_UNIT_CONFIG[item.quantityUnit]
  const { max, min } = getItemQuantityConstraints(item)
  const msg = (kind: "min" | "max", value: number) => t(`${kind}${item.quantityUnit}`, { value })
  const base = z.coerce.number(t("required")).min(min, msg("min", min)).max(max, msg("max", max))
  return z.object({
    quantity: z.preprocess(
      znum,
      cfg.inputMode === "decimal"
        ? base.multipleOf(cfg.precision, t(`precision${item.quantityUnit}`))
        : base.int(t("integer"))
    ),
  })
}
