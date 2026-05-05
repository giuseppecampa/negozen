"use client"

import { ArrowUpDown } from "lucide-react"
import { useTranslations } from "next-intl"
import { useQueryStates } from "nuqs"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { itemsParsers } from "@/features/items/parsers"
import { cn } from "@/utils/tailwind.utils"

const OPTIONS = (showPrices: boolean) => [
  { desc: true, id: "createdAt", labelKey: "createdAtDesc" },
  ...(showPrices ? [{ desc: false, id: "effectivePrice", labelKey: "effectivePriceAsc" }] : []),
  ...(showPrices ? [{ desc: true, id: "effectivePrice", labelKey: "effectivePriceDesc" }] : []),
  { desc: false, id: "name", labelKey: "nameAsc" },
  { desc: true, id: "name", labelKey: "nameDesc" },
]

function ItemsSortingDropdown({ showPrices }: { showPrices: boolean }) {
  const t = useTranslations("features.items.ItemsSortingDropdown")
  const [{ sorting }, setSearchParams] = useQueryStates(itemsParsers)
  const [isOpen, setIsOpen] = useState(false)
  return (
    <DropdownMenu onOpenChange={setIsOpen} open={isOpen}>
      <DropdownMenuTrigger asChild>
        <Button className="bg-card" size="icon" variant="outline">
          <ArrowUpDown
            className={cn("transition-transform duration-200", { "rotate-180": isOpen })}
          />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {OPTIONS(showPrices).map((option) => (
          <DropdownMenuCheckboxItem
            checked={
              (sorting.length === 0 && option.id === "createdAt") ||
              sorting.some(({ desc, id }) => id === option.id && desc === option.desc)
            }
            className="cursor-pointer justify-between"
            key={`${option.id}-${option.desc}`}
            onClick={() =>
              setSearchParams((previous) => ({
                ...previous,
                pageIndex: 0,
                sorting: [{ desc: option.desc, id: option.id }],
              }))
            }
          >
            {t(option.labelKey)}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export { ItemsSortingDropdown }
