import z from "zod"

export type SetCartItemQuantityInput = z.input<typeof setCartItemQuantitySchema>
export type SetCartItemQuantityOutput = z.output<typeof setCartItemQuantitySchema>

export const setCartItemQuantitySchema = z.object({
  itemId: z.string().min(1),
  quantity: z.number().int().min(0),
})
