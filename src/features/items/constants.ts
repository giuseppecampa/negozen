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
