import { Item, ItemQuantityUnit } from "@/generated/prisma/browser"

export type ItemFilter = {
  filters: string[]
  id: string
  title?: string
}

export type LineBreakdown = {
  discount: null | number
  discountAmount: number
  effectivePrice: number
  excise: null | number
  exciseAmount: number
  finalPrice: number
  hasDiscount: boolean
  hasExcise: boolean
  hasPieceWeight: boolean
  hasVat: boolean
  packageBasePrice: number
  packageEffectivePrice: number
  packageExciseAmount: number
  packagePreTaxPrice: number
  packagingSize: number
  preTaxLine: number
  price: number
  quantity: number
  quantityUnit: ItemQuantityUnit
  unitPrice: number
  vat: null | number
  vatAmount: number
  weightPerPiece: number
}

export type LineBreakdownInput = {
  discount: null | number
  excise: null | number
  packagingSize: null | number
  price: null | number
  quantity: number
  quantityUnit: ItemQuantityUnit
  vat: null | number
  weightPerPiece: null | number
}

export type PaginatedItems = {
  rows: Item[]
  totalCount: number
  totalPages: number
}
