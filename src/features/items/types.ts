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
