import z from "zod"

export const MAX_CART_ITEM_QUANTITY = 999

export type SetCartItemQuantityInput = z.input<typeof setCartItemQuantitySchema>
export type SetCartItemQuantityOutput = z.output<typeof setCartItemQuantitySchema>

export const setCartItemQuantitySchema = z.object({
  itemId: z.string().min(1),
  quantity: z.number().int().min(0).max(MAX_CART_ITEM_QUANTITY),
})
