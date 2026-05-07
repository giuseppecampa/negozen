import { Item } from "@/generated/prisma/browser"

export type PaginatedItems = {
  rows: Item[]
  totalCount: number
  totalPages: number
}

export type ItemFilter = {
  filters: string[]
  id: string
  title?: string
}

export type LineBreakdownInput = {
  discount: null | number
  excise: null | number
  packagingSize: null | number
  price: null | number
  quantity: number
  vat: null | number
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
  hasVat: boolean
  packageBasePrice: number
  packageEffectivePrice: number
  packageExciseAmount: number
  packagePreTaxPrice: number
  packagingSize: number
  preTaxLine: number
  price: number
  quantity: number
  vat: null | number
  vatAmount: number
}
