export const ITEM_CORE_ATTRIBUTE_KEYS = [
  "name",
  "description",
  "price",
  "discount",
  "category",
  "brand",
  "available",
  "image",
] as const

export const ITEM_OPTIONAL_ATTRIBUTE_KEYS = [
  "excise",
  "maxOrderWeight",
  "minOrderWeight",
  "packagingSize",
  "vat",
] as const

export type ItemOptionalAttributeKey = (typeof ITEM_OPTIONAL_ATTRIBUTE_KEYS)[number]

export const ITEM_ATTRIBUTE_DEFAULT_VALUES: Record<ItemOptionalAttributeKey, null | number> = {
  excise: null,
  maxOrderWeight: null,
  minOrderWeight: null,
  packagingSize: 1,
  vat: null,
}
