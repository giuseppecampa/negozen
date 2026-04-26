import { createSearchParamsCache, inferParserType, parseAsInteger, parseAsJson } from "nuqs/server"
import z from "zod"

export const dataTableParsers = {
  filters: parseAsJson(
    z.array(z.object({ id: z.string(), value: z.array(z.string()) }))
  ).withDefault([]),
  pageIndex: parseAsInteger.withDefault(0),
  pageSize: parseAsInteger.withDefault(10),
  rowSelection: parseAsJson(z.record(z.string(), z.boolean())).withDefault({}),
  sorting: parseAsJson(z.array(z.object({ desc: z.boolean(), id: z.string() }))).withDefault([]),
}

export const dataTableSearchParamsCache = createSearchParamsCache(dataTableParsers)

export type DataTableFilters = inferParserType<typeof dataTableParsers.filters>
export type DataTablePageIndex = inferParserType<typeof dataTableParsers.pageIndex>
export type DataTablePageSize = inferParserType<typeof dataTableParsers.pageSize>
export type DataTableRowSelection = inferParserType<typeof dataTableParsers.rowSelection>
export type DataTableSorting = inferParserType<typeof dataTableParsers.sorting>
