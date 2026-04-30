"use client"

import { ChevronFirst, ChevronLast, ChevronLeft, ChevronRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Text } from "@/components/ui/text"

function PaginationControls({
  onPageChange,
  pageIndex,
  summaryText,
  totalPages,
}: {
  onPageChange: (next: number) => void
  pageIndex: number
  summaryText: string
  totalPages: number
}) {
  if (totalPages <= 1) return null

  const canPrevious = pageIndex > 0
  const canNext = pageIndex < totalPages - 1

  return (
    <div className="flex items-center justify-end gap-2 p-2">
      <Text as="span" className="mr-2 whitespace-nowrap" tone="muted" variant="helper">
        {summaryText}
      </Text>
      <Button disabled={!canPrevious} onClick={() => onPageChange(0)} size="icon" variant="outline">
        <ChevronFirst />
      </Button>
      <Button
        disabled={!canPrevious}
        onClick={() => onPageChange(pageIndex - 1)}
        size="icon"
        variant="outline"
      >
        <ChevronLeft />
      </Button>
      <Button
        disabled={!canNext}
        onClick={() => onPageChange(pageIndex + 1)}
        size="icon"
        variant="outline"
      >
        <ChevronRight />
      </Button>
      <Button
        disabled={!canNext}
        onClick={() => onPageChange(totalPages - 1)}
        size="icon"
        variant="outline"
      >
        <ChevronLast />
      </Button>
    </div>
  )
}

export { PaginationControls }
