import {
  createSearchParamsCache,
  inferParserType,
  parseAsInteger,
  parseAsJson,
  parseAsString,
} from "nuqs/server"
import z from "zod"

import { TENANT_ROUTES } from "@/constants/routes.constants"

export const itemsParsers = {
  filters: parseAsJson(
    z.array(z.object({ id: z.string(), value: z.array(z.string()) }))
  ).withDefault([]),
  pageIndex: parseAsInteger.withDefault(0),
  pageSize: parseAsInteger.withDefault(48),
  q: parseAsString.withDefault(""),
  sorting: parseAsJson(z.array(z.object({ desc: z.boolean(), id: z.string() }))).withDefault([]),
}

export const itemsSearchParamsCache = createSearchParamsCache(itemsParsers)

export function getNumberOfAppliedFilters({ filters }: ItemsSearchParams) {
  return filters.reduce((acc, filter) => acc + filter.value.length, 0)
}

export function getFilterValues({ filters }: ItemsSearchParams, filterId: string) {
  return filters.filter(({ id }) => id === filterId).flatMap(({ value }) => value)
}

export function getItemsFiltersHref(filters: ItemsSearchParams["filters"]) {
  return `${TENANT_ROUTES.ANONYMOUS_ITEMS}?filters=${encodeURIComponent(JSON.stringify(filters))}`
}

export function getSortingValues({ sorting }: ItemsSearchParams) {
  return sorting.length > 0
    ? sorting.map(({ desc, id }) => ({ [id]: desc ? "desc" : "asc" }))
    : [{ createdAt: "desc" }]
}

export type ItemsSearchParams = inferParserType<typeof itemsParsers>
