import z from "zod"

import { Item, ItemQuantityUnit } from "@/generated/prisma/browser"
import { normalizeName, normalizeTitleCase } from "@/lib/utils/normalize.utils"
import { computeEffectivePrice } from "@/utils/basic.utils"
import { znum, zstr } from "@/utils/input.utils"
import { safeField } from "@/utils/safety.utils"

export type CreateItemInput = z.input<typeof createItemSchema>
export type CreateItemOutput = z.output<typeof createItemSchema>
export type DeleteItemInput = z.input<typeof deleteItemSchema>
export type DeleteItemOutput = z.output<typeof deleteItemSchema>
export type UpdateItemInput = z.input<typeof updateItemSchema>
export type UpdateItemOutput = z.output<typeof updateItemSchema>

export const createItemSchema = z
  .object({
    available: z.boolean(),
    brand: z
      .string()
      .trim()
      .min(1, "features.items.schema.brand.required")
      .max(50, "features.items.schema.brand.maxLength")
      .transform(normalizeTitleCase),
    category: z
      .string()
      .trim()
      .min(1, "features.items.schema.category.required")
      .max(50, "features.items.schema.category.maxLength")
      .transform(normalizeTitleCase),
    description: z.preprocess(
      zstr,
      z
        .string()
        .trim()
        .max(500, "features.items.schema.description.maxLength")
        .transform((v) => v || null)
    ),
    discount: z.preprocess(
      znum,
      z.coerce
        .number()
        .min(0, "zod.invalid.percentage")
        .max(100, "zod.invalid.percentage")
        .multipleOf(0.01, "zod.invalid.decimal")
        .optional()
        .transform((v) => v ?? null)
    ),
    excise: z.preprocess(
      znum,
      z.coerce
        .number()
        .min(0, "zod.invalid.price")
        .multipleOf(0.01, "zod.invalid.decimal")
        .optional()
        .transform((v) => v ?? null)
    ),
    image: z
      .instanceof(File)
      .refine((f) => f.size > 0, "zod.invalid.imageEmpty")
      .refine((f) => f.size <= 10 * 1024 * 1024, "zod.invalid.imageTooLarge")
      .refine(
        (f) => ["image/jpeg", "image/png", "image/webp"].includes(f.type),
        "zod.invalid.imageType"
      )
      .optional(),
    maxOrderWeight: z.preprocess(
      znum,
      z.coerce
        .number()
        .min(0, "zod.invalid.weight")
        .multipleOf(0.01, "zod.invalid.decimal")
        .optional()
        .transform((v) => v ?? null)
    ),
    minOrderWeight: z.preprocess(
      znum,
      z.coerce
        .number()
        .min(0, "zod.invalid.weight")
        .multipleOf(0.01, "zod.invalid.decimal")
        .optional()
        .transform((v) => v ?? null)
    ),
    name: z
      .string()
      .trim()
      .min(1, "features.items.schema.name.required")
      .max(50, "features.items.schema.name.maxLength")
      .transform(normalizeName),
    packagingSize: z.preprocess(
      znum,
      z.coerce
        .number()
        .int("zod.invalid.integer")
        .min(1, "features.items.schema.packagingSize.min")
        .optional()
        .transform((v) => v ?? 1)
    ),
    price: z.preprocess(
      znum,
      z.coerce
        .number()
        .min(0, "zod.invalid.price")
        .multipleOf(0.01, "zod.invalid.decimal")
        .optional()
        .transform((v) => v ?? null)
    ),
    quantityUnit: z.enum(ItemQuantityUnit).default(ItemQuantityUnit.PIECE),
    vat: z.preprocess(
      znum,
      z.coerce
        .number()
        .min(0, "zod.invalid.percentage")
        .max(100, "zod.invalid.percentage")
        .multipleOf(0.01, "zod.invalid.decimal")
        .optional()
        .transform((v) => v ?? null)
    ),
    weightPerPiece: z.preprocess(
      znum,
      z.coerce
        .number()
        .gt(0, "zod.invalid.weight")
        .multipleOf(0.001, "zod.invalid.decimal")
        .optional()
        .transform((v) => v ?? null)
    ),
  })
  .check((ctx) => {
    const { maxOrderWeight, minOrderWeight, quantityUnit, weightPerPiece } = ctx.value
    if (minOrderWeight !== null && maxOrderWeight !== null && maxOrderWeight <= minOrderWeight) {
      ctx.issues.push({
        code: "custom",
        input: maxOrderWeight,
        message: "features.items.schema.maxOrderWeight.belowMin",
        path: ["maxOrderWeight"],
      })
      ctx.issues.push({
        code: "custom",
        input: minOrderWeight,
        message: "features.items.schema.minOrderWeight.aboveMax",
        path: ["minOrderWeight"],
      })
    }
    if (weightPerPiece !== null && quantityUnit !== ItemQuantityUnit.PIECE) {
      ctx.issues.push({
        code: "custom",
        input: weightPerPiece,
        message: "features.items.schema.weightPerPiece.pieceOnly",
        path: ["weightPerPiece"],
      })
    }
  })

export const deleteItemSchema = z.object({ id: z.string().min(1) })

export const updateItemSchema = createItemSchema.extend(deleteItemSchema.shape)

export const itemAdapter = {
  toData: (
    values: CreateItemInput
  ): Omit<Item, "createdAt" | "id" | "imagePublicId" | "imageUrl" | "tenantId" | "updatedAt"> => {
    const shape = createItemSchema.shape
    const parsedValues = {
      available: safeField(shape.available, values.available, values.available),
      brand: safeField(shape.brand, values.brand, values.brand),
      category: safeField(shape.category, values.category, values.category),
      description: safeField(shape.description, values.description, null),
      discount: safeField(shape.discount, values.discount, null),
      excise: safeField(shape.excise, values.excise, null),
      maxOrderWeight: safeField(shape.maxOrderWeight, values.maxOrderWeight, null),
      minOrderWeight: safeField(shape.minOrderWeight, values.minOrderWeight, null),
      name: safeField(shape.name, values.name, values.name),
      packagingSize: safeField(shape.packagingSize, values.packagingSize, 1),
      price: safeField(shape.price, values.price, null),
      quantityUnit: safeField(shape.quantityUnit, values.quantityUnit, ItemQuantityUnit.PIECE),
      vat: safeField(shape.vat, values.vat, null),
      weightPerPiece: safeField(shape.weightPerPiece, values.weightPerPiece, null),
    }
    return {
      ...parsedValues,
      effectivePrice: computeEffectivePrice(parsedValues.price, parsedValues.discount),
    }
  },
  // eslint-disable-next-line complexity
  toForm: (item: Item): UpdateItemInput => ({
    available: item.available,
    brand: item.brand,
    category: item.category,
    description: item.description ?? "",
    discount: item.discount?.toString() ?? "",
    excise: item.excise?.toString() ?? "",
    id: item.id,
    maxOrderWeight: item.maxOrderWeight?.toString() ?? "",
    minOrderWeight: item.minOrderWeight?.toString() ?? "",
    name: item.name,
    packagingSize: item.packagingSize.toString(),
    price: item.price?.toString() ?? "",
    quantityUnit: item.quantityUnit,
    vat: item.vat?.toString() ?? "",
    weightPerPiece: item.weightPerPiece?.toString() ?? "",
  }),
}
