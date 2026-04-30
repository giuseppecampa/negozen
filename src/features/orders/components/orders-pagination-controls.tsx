"use client"

import { useTranslations } from "next-intl"
import { useQueryStates } from "nuqs"

import { PaginationControls } from "@/components/ui/pagination-controls"
import { ordersParsers } from "@/features/orders/parsers"

function OrdersPaginationControls({ totalPages }: { totalPages: number }) {
  const t = useTranslations("features.orders.OrdersPagination")
  const [{ pageIndex }, setSearchParams] = useQueryStates(ordersParsers)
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

export { OrdersPaginationControls }
