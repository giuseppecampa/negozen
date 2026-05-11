import {
  createSearchParamsCache,
  inferParserType,
  parseAsArrayOf,
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
} from "nuqs/server"

import { OrderStatus } from "@/generated/prisma/enums"

export const ORDERS_TIME_RANGES = [
  "today",
  "lastWeek",
  "lastMonth",
  "last6Months",
  "lastYear",
  "all",
] as const

export const ORDER_STATES = [
  OrderStatus.OPEN,
  OrderStatus.ACCEPTED,
  OrderStatus.CLOSED,
  OrderStatus.REJECTED,
] as const

export const ordersParsers = {
  pageIndex: parseAsInteger.withDefault(0),
  pageSize: parseAsInteger.withDefault(24),
  q: parseAsString.withDefault(""),
  states: parseAsArrayOf(parseAsStringLiteral(ORDER_STATES)).withDefault([]),
  timeRange: parseAsStringLiteral(ORDERS_TIME_RANGES).withDefault("all"),
}

export const ordersSearchParamsCache = createSearchParamsCache(ordersParsers)

export type OrdersTimeRange = (typeof ORDERS_TIME_RANGES)[number]
export type OrdersSearchParams = inferParserType<typeof ordersParsers>
