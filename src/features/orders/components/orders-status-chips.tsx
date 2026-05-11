"use client"

import { useTranslations } from "next-intl"
import { useQueryStates } from "nuqs"

import { Button } from "@/components/ui/button"
import { ORDER_STATES, ordersParsers } from "@/features/orders/parsers"
import { OrderStatus } from "@/generated/prisma/enums"

function OrdersStatusChips() {
  const tStatus = useTranslations("enums.OrderStatus")
  const [{ states }, setSearchParams] = useQueryStates(ordersParsers)

  const toggleState = (state: OrderStatus) => {
    setSearchParams((previous) => ({
      ...previous,
      pageIndex: 0,
      states: previous.states.includes(state)
        ? previous.states.filter((s) => s !== state)
        : [...previous.states, state],
    }))
  }

  return (
    <div className="flex w-full items-center gap-2 overflow-x-auto">
      {ORDER_STATES.map((state) => {
        const active = states.includes(state)
        return (
          <Button
            aria-pressed={active}
            className="border-border rounded-full border"
            key={state}
            onClick={() => toggleState(state)}
            size="sm"
            variant={active ? "default" : "outline"}
          >
            {tStatus(state)}
          </Button>
        )
      })}
    </div>
  )
}

export { OrdersStatusChips }
