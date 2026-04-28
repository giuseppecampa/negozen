"use client"

import { ChevronFirst, ChevronLast, ChevronLeft, ChevronRight } from "lucide-react"
import { useTranslations } from "next-intl"
import { useQueryStates } from "nuqs"

import { Button } from "@/components/ui/button"
import { Text } from "@/components/ui/text"
import { itemsParsers } from "@/features/items/parsers"

function ItemsPagination({ totalPages }: { totalPages: number }) {
  const t = useTranslations("features.items.ItemsPagination")
  const [{ pageIndex }, setSearchParams] = useQueryStates(itemsParsers)

  const canPrevious = pageIndex > 0
  const canNext = pageIndex < totalPages - 1

  const goTo = (next: number) => {
    setSearchParams((previous) => ({ ...previous, pageIndex: next }))
  }

  if (totalPages > 1) {
    return (
      <div className="flex items-center justify-end gap-2 p-2">
        <Text as="span" className="mr-2 whitespace-nowrap" tone="muted" variant="helper">
          {t("summary", { currentPage: Math.min(pageIndex + 1, totalPages), totalPages })}
        </Text>
        <Button disabled={!canPrevious} onClick={() => goTo(0)} size="icon" variant="outline">
          <ChevronFirst />
        </Button>
        <Button
          disabled={!canPrevious}
          onClick={() => goTo(pageIndex - 1)}
          size="icon"
          variant="outline"
        >
          <ChevronLeft />
        </Button>
        <Button
          disabled={!canNext}
          onClick={() => goTo(pageIndex + 1)}
          size="icon"
          variant="outline"
        >
          <ChevronRight />
        </Button>
        <Button
          disabled={!canNext}
          onClick={() => goTo(totalPages - 1)}
          size="icon"
          variant="outline"
        >
          <ChevronLast />
        </Button>
      </div>
    )
  }

  return null
}

export { ItemsPagination }
