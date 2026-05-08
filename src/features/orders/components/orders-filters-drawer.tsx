"use client"

import { ArrowRight, RotateCcw, Search, X } from "lucide-react"
import { useTranslations } from "next-intl"
import { useQueryStates } from "nuqs"

import { Button, buttonVariants } from "@/components/ui/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import { Heading } from "@/components/ui/heading"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Switch } from "@/components/ui/switch"
import { Text } from "@/components/ui/text"
import {
  getNumberOfAppliedOrdersFilters,
  ORDER_STATES,
  ORDERS_TIME_RANGES,
  ordersParsers,
  OrdersTimeRange,
} from "@/features/orders/parsers"
import { OrderStatus } from "@/generated/prisma/enums"
import { useContextProvider } from "@/lib/providers/context.provider"
import { cn } from "@/utils/tailwind.utils"

function OrdersFiltersDrawerTrigger({ withLabel }: { withLabel?: boolean }) {
  const t = useTranslations("features.orders.OrdersFiltersDrawer")
  const { setAreOrdersFiltersOpen } = useContextProvider()
  const [searchParams] = useQueryStates(ordersParsers)
  const numberOfAppliedFilters = getNumberOfAppliedOrdersFilters(searchParams)
  return (
    <Button
      className={cn("bg-card relative", { "grow sm:flex-0": withLabel })}
      onClick={() => setAreOrdersFiltersOpen(true)}
      size={withLabel ? "default" : "icon"}
      variant="outline"
    >
      <Search />
      {withLabel ? t("title") : <span className="sr-only">{t("title")}</span>}
      {numberOfAppliedFilters > 0 && (
        <div className="bg-badge absolute -top-2.5 -right-2.5 flex size-5 items-center justify-center rounded-full">
          <Text as="span" className="text-badge-foreground" variant="info">
            {numberOfAppliedFilters}
          </Text>
        </div>
      )}
    </Button>
  )
}

function OrdersFiltersDrawer() {
  const t = useTranslations("features.orders.OrdersFiltersDrawer")
  const tStatus = useTranslations("enums.OrderStatus")
  const tTimeRange = useTranslations("features.orders.OrdersTimeRangeFilter")

  const { areOrdersFiltersOpen, setAreOrdersFiltersOpen } = useContextProvider()
  const [searchParams, setSearchParams] = useQueryStates(ordersParsers)
  const numberOfAppliedFilters = getNumberOfAppliedOrdersFilters(searchParams)

  const toggleState = (state: OrderStatus) => (isChecked: boolean) => {
    setSearchParams((previous) => ({
      ...previous,
      pageIndex: 0,
      states: isChecked ? [...previous.states, state] : previous.states.filter((s) => s !== state),
    }))
  }

  const setTimeRange = (range: OrdersTimeRange) => {
    setSearchParams((previous) => ({ ...previous, pageIndex: 0, timeRange: range }))
  }

  return (
    <Drawer
      direction="left"
      onOpenChange={() => setAreOrdersFiltersOpen((prev) => !prev)}
      open={areOrdersFiltersOpen}
    >
      <DrawerContent className="w-screen!">
        <DrawerHeader>
          <div className="flex items-center gap-3">
            <DrawerTitle>{t("title")}</DrawerTitle>
            <DrawerDescription className="sr-only">{t("title")}</DrawerDescription>
            <DrawerClose
              className={cn("ml-auto", buttonVariants({ size: "icon-lg", variant: "ghost" }))}
            >
              <X />
            </DrawerClose>
          </div>
        </DrawerHeader>
        <ScrollArea className="min-h-0 flex-1">
          <div className="flex flex-col gap-3">
            <div className="border-border bg-background mx-4 flex flex-col gap-2 rounded-xl px-3 py-2 dark:border">
              <Heading as="h3" variant="eyebrow">
                {t("statusTitle")}
              </Heading>
              <ul className="divide-border flex flex-col divide-y">
                {ORDER_STATES.map((state) => {
                  const id = `orders-filter-state-${state}`
                  return (
                    <li key={state}>
                      <label
                        className="flex cursor-pointer items-center justify-between gap-2 py-2"
                        htmlFor={id}
                      >
                        <Switch
                          checked={searchParams.states.includes(state)}
                          id={id}
                          onCheckedChange={toggleState(state)}
                          size="md"
                        />
                        <Text as="span">{tStatus(state)}</Text>
                      </label>
                    </li>
                  )
                })}
              </ul>
            </div>
            <div className="border-border bg-background mx-4 flex flex-col gap-2 rounded-xl px-3 py-2 dark:border">
              <Heading as="h3" variant="eyebrow">
                {t("timeRangeTitle")}
              </Heading>
              <ul className="divide-border flex flex-col divide-y">
                {ORDERS_TIME_RANGES.map((range) => {
                  const id = `orders-filter-range-${range}`
                  return (
                    <li key={range}>
                      <label
                        className="flex cursor-pointer items-center justify-between gap-2 py-2"
                        htmlFor={id}
                      >
                        <Switch
                          checked={searchParams.timeRange === range}
                          id={id}
                          onCheckedChange={(isChecked) => isChecked && setTimeRange(range)}
                          size="md"
                        />
                        <Text as="span">{tTimeRange(range)}</Text>
                      </label>
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>
        </ScrollArea>
        <DrawerFooter>
          {numberOfAppliedFilters > 0 && (
            <DrawerClose asChild>
              <Button
                className="justify-between"
                onClick={() => setSearchParams(null)}
                variant="outline"
              >
                {t("clearAll")}
                <RotateCcw />
              </Button>
            </DrawerClose>
          )}
          <DrawerClose asChild>
            <Button className="justify-between">
              {t("showResults")}
              <ArrowRight />
            </Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}

export { OrdersFiltersDrawer, OrdersFiltersDrawerTrigger }
