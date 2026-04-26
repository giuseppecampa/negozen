"use client"

import { ArrowUpDown } from "lucide-react"
import { useQueryStates } from "nuqs"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/utils/tailwind.utils"

import { itemsParsers } from "../parsers"

const OPTIONS = [
  { desc: true, id: "createdAt", label: "Ultimi aggiunti" },
  { desc: false, id: "effectivePrice", label: "Prezzo crescente" },
  { desc: true, id: "effectivePrice", label: "Prezzo decrescente" },
  { desc: false, id: "name", label: "Nome crescente" },
  { desc: true, id: "name", label: "Nome decrescente" },
]

function ItemsSortingDropdown() {
  const [{ sorting }, setSearchParams] = useQueryStates(itemsParsers)
  const [isOpen, setIsOpen] = useState(false)
  return (
    <DropdownMenu onOpenChange={setIsOpen} open={isOpen}>
      <DropdownMenuTrigger asChild>
        <Button size="icon" variant="outline">
          <ArrowUpDown
            className={cn("transition-transform duration-200", { "rotate-180": isOpen })}
          />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {OPTIONS.map((option) => (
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
            {option.label}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export { ItemsSortingDropdown }
