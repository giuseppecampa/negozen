"use client"

import { ArrowRight, Ban, ChevronDown, Search, X } from "lucide-react"
import { useTranslations } from "next-intl"
import { useQueryStates } from "nuqs"
import { useState } from "react"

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
import {
  InputGroup,
  InputGroupAddon,
  InputGroupClearButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Loader } from "@/components/ui/loader"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Switch } from "@/components/ui/switch"
import { Text } from "@/components/ui/text"
import { TAGS } from "@/constants/tag.constants"
import { getNumberOfAppliedFilters, itemsParsers } from "@/features/items/parsers"
import { ItemFilter, PaginatedItems } from "@/features/items/types"
import useQueryData from "@/hooks/use-query-data"
import { useContextProvider } from "@/providers/context.provider"
import { cn } from "@/utils/tailwind.utils"

function ItemsFiltersDrawerTrigger() {
  const { setAreItemsFiltersOpen } = useContextProvider()
  const [searchParams] = useQueryStates(itemsParsers)
  const numberOfAppliedFilters = getNumberOfAppliedFilters(searchParams)
  return (
    <Button
      className="bg-card relative"
      onClick={() => setAreItemsFiltersOpen(true)}
      size="icon"
      variant="outline"
    >
      <Search />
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

const COLLAPSED_FILTERS_COUNT = 8

type ItemsFilterGroupProps = {
  group: {
    checked: (value: string) => boolean
    onCheckedChange: (value: string) => (isChecked: boolean) => void
  } & ItemFilter
}

function ItemsFilterGroup({ group }: ItemsFilterGroupProps) {
  const t = useTranslations("features.items.ItemsFiltersDrawer")
  const [query, setQuery] = useState("")
  const [isExpanded, setIsExpanded] = useState(false)

  const isSearchable = group.filters.length > COLLAPSED_FILTERS_COUNT
  const normalizedQuery = query.trim().toLowerCase()
  const matchingFilters = group.filters.filter((filter) =>
    filter.toLowerCase().includes(normalizedQuery)
  )
  const headFilters = matchingFilters.slice(0, COLLAPSED_FILTERS_COUNT)
  const tailFilters = matchingFilters.slice(COLLAPSED_FILTERS_COUNT)
  const hasMore = tailFilters.length > 0

  function renderFilter(filter: string) {
    const id = `filter-${group.id}-${filter}`
    return (
      <li key={filter}>
        <label className="flex cursor-pointer items-center justify-between gap-2 py-2" htmlFor={id}>
          <Switch
            checked={group.checked(filter)}
            id={id}
            onCheckedChange={group.onCheckedChange(filter)}
            size="md"
          />
          <Text as="span">{filter}</Text>
        </label>
      </li>
    )
  }

  return (
    <div className="border-border bg-background mx-4 flex flex-col gap-2 rounded-xl px-3 py-2 dark:border">
      {group.title && (
        <div className="flex items-start justify-between gap-2">
          <Heading as="h3" variant="eyebrow">
            {group.title}
          </Heading>
        </div>
      )}
      {isSearchable && (
        <InputGroup>
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
          <InputGroupInput
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("searchPlaceholder")}
            value={query}
          />
          {!!query && (
            <InputGroupAddon align="inline-end">
              <InputGroupClearButton onClick={() => setQuery("")} />
            </InputGroupAddon>
          )}
        </InputGroup>
      )}
      <div className={cn("flex flex-col", isSearchable && "min-h-80")}>
        {matchingFilters.length > 0 ? (
          <>
            <ul className="divide-border flex flex-col divide-y">
              {headFilters.map(renderFilter)}
            </ul>
            {hasMore && (
              <div
                className={cn(
                  "grid transition-[grid-template-rows] duration-300 ease-out",
                  isExpanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                )}
              >
                <div className="overflow-hidden">
                  <ul className="divide-border border-border flex flex-col divide-y border-t">
                    {tailFilters.map(renderFilter)}
                  </ul>
                </div>
              </div>
            )}
          </>
        ) : (
          <Text className="py-3 text-center" tone="muted" variant="helper">
            {t("noResults")}
          </Text>
        )}
      </div>
      {hasMore && (
        <Button
          className="text-muted-foreground self-center"
          onClick={() => setIsExpanded((previous) => !previous)}
          size="sm"
          variant="ghost"
        >
          {isExpanded ? t("showLess") : t("showAll", { count: matchingFilters.length })}
          <ChevronDown className={cn("transition-transform", isExpanded && "rotate-180")} />
        </Button>
      )}
    </div>
  )
}

function ItemsFiltersDrawer({ tenantId }: { tenantId: string }) {
  const t = useTranslations("features.items.ItemsFiltersDrawer")
  const { areItemsFiltersOpen, setAreItemsFiltersOpen } = useContextProvider()
  const [searchParams, setSearchParams] = useQueryStates(itemsParsers)
  const numberOfAppliedFilters = getNumberOfAppliedFilters(searchParams)

  const { data: items, isDataFetching } = useQueryData<PaginatedItems>([
    TAGS.TENANT_ITEMS(tenantId),
    searchParams,
  ])

  const { data: itemFilters = [] } = useQueryData<ItemFilter[]>([
    TAGS.TENANT_ITEM_FILTERS(tenantId),
    searchParams.q,
  ])

  const filterGroups = itemFilters
    .filter((filter) => filter.filters.length > 0)
    .map((filter) => ({
      ...filter,
      checked: (filterValue: string) =>
        searchParams.filters.some(
          ({ id, value }) => id === filter.id && value.includes(filterValue)
        ),
      onCheckedChange: (filterValue: string) => (isChecked: boolean) =>
        setSearchParams((previous) => {
          const others = previous.filters.filter(({ id }) => id !== filter.id)
          const current = previous.filters.find(({ id }) => id === filter.id)?.value ?? []
          return {
            ...previous,
            filters: isChecked
              ? [...others, { id: filter.id, value: [...current, filterValue] }]
              : [...others, { id: filter.id, value: current.filter((v) => v !== filterValue) }],
            pageIndex: 0,
          }
        }),
    }))

  return (
    <Drawer
      direction="left"
      onOpenChange={() => setAreItemsFiltersOpen((prev) => !prev)}
      open={areItemsFiltersOpen}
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
            {filterGroups.map((group) => (
              <ItemsFilterGroup group={group} key={group.id} />
            ))}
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
                <Ban />
              </Button>
            </DrawerClose>
          )}
          <DrawerClose asChild>
            <Button className="justify-between">
              {isDataFetching ? (
                <Loader backgroundColor="bg-loader-inverse" className="mx-auto" />
              ) : (
                <div className="contents">
                  {t("showResults", { count: items?.totalCount ?? 0 })}
                  <ArrowRight />
                </div>
              )}
            </Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}

export { ItemsFiltersDrawer, ItemsFiltersDrawerTrigger }
