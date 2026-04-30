"use client"

import { useTranslations } from "next-intl"
import { useQueryStates } from "nuqs"

import { PaginationControls } from "@/components/ui/pagination-controls"
import { itemsParsers } from "@/features/items/parsers"

function ItemsPaginationControls({ totalPages }: { totalPages: number }) {
  const t = useTranslations("features.items.ItemsPagination")
  const [{ pageIndex }, setSearchParams] = useQueryStates(itemsParsers)
  return (
    <PaginationControls
      onPageChange={(next) => setSearchParams((previous) => ({ ...previous, pageIndex: next }))}
      pageIndex={pageIndex}
      summaryText={t("summary", {
        currentPage: Math.min(pageIndex + 1, totalPages),
        totalPages,
      })}
      totalPages={totalPages}
    />
  )
}

export { ItemsPaginationControls }
