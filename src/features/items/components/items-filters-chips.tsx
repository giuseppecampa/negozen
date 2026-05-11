"use client"

import { X } from "lucide-react"
import { useQueryStates } from "nuqs"

import { Button } from "@/components/ui/button"
import { itemsParsers } from "@/features/items/parsers"

function ItemsFiltersChips() {
  const [{ filters }, setSearchParams] = useQueryStates(itemsParsers)

  const removeValue = (filterId: string, filterValue: string) => {
    setSearchParams((previous) => {
      const others = previous.filters.filter(({ id }) => id !== filterId)
      const current = previous.filters.find(({ id }) => id === filterId)?.value ?? []
      const nextValues = current.filter((v) => v !== filterValue)
      return {
        ...previous,
        filters: nextValues.length > 0 ? [...others, { id: filterId, value: nextValues }] : others,
        pageIndex: 0,
      }
    })
  }

  return (
    <div className="flex w-full items-center gap-2 overflow-x-auto">
      {filters.flatMap(({ id, value }) =>
        value.map((filterValue) => (
          <Button
            className="border-border shrink-0 rounded-full border"
            key={`${id}-${filterValue}`}
            onClick={() => removeValue(id, filterValue)}
            size="sm"
            variant="default"
          >
            {filterValue}
            <X />
          </Button>
        ))
      )}
    </div>
  )
}

export { ItemsFiltersChips }
