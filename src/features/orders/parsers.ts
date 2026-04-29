import { inferParserType, parseAsInteger, parseAsStringLiteral } from "nuqs/server"

export const ORDERS_TIME_RANGES = [
  "today",
  "lastWeek",
  "lastMonth",
  "last6Months",
  "lastYear",
  "all",
] as const

export const ordersParsers = {
  pageIndex: parseAsInteger.withDefault(0),
  timeRange: parseAsStringLiteral(ORDERS_TIME_RANGES).withDefault("all"),
}

export type OrdersTimeRange = (typeof ORDERS_TIME_RANGES)[number]
export type OrdersSearchParams = inferParserType<typeof ordersParsers>
