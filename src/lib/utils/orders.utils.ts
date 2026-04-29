import { OrdersTimeRange } from "@/features/orders/parsers"
import { OrderStatus, Prisma } from "@/generated/prisma/client"

export type Order = {
  createdAt: Date
  customer: {
    businessName: null | string
    id: string
    name: null | string
    phoneNumber: null | string
    surname: null | string
  }
  id: string
  items: Prisma.OrderItemGetPayload<object>[]
  status: OrderStatus
  total: number
}

export type CustomerOrder = Omit<Order, "customer">

const TIME_RANGE_TO_DAYS: Record<OrdersTimeRange, number | null> = {
  all: null,
  last6Months: 180,
  lastMonth: 30,
  lastWeek: 7,
  lastYear: 365,
  today: 1,
}

export function getOrdersCreatedAtFloor(range: OrdersTimeRange): Date | null {
  if (range === "all") return null
  if (range === "today") {
    const start = new Date()
    start.setHours(0, 0, 0, 0)
    return start
  }
  const days = TIME_RANGE_TO_DAYS[range]
  if (days === null) return null
  const start = new Date()
  start.setDate(start.getDate() - days)
  return start
}

export function mapOrder(order: {
  createdAt: Date
  id: string
  items: Prisma.OrderItemGetPayload<object>[]
  status: OrderStatus
  total: number
  user: {
    businessName: null | string
    id: string
    name: null | string
    phoneNumber: null | string
    surname: null | string
  }
}): Order {
  return {
    createdAt: order.createdAt,
    customer: {
      businessName: order.user.businessName,
      id: order.user.id,
      name: order.user.name,
      phoneNumber: order.user.phoneNumber,
      surname: order.user.surname,
    },
    id: order.id,
    items: order.items,
    status: order.status,
    total: order.total,
  }
}

export function mapCustomerOrder(order: {
  createdAt: Date
  id: string
  items: Prisma.OrderItemGetPayload<object>[]
  status: OrderStatus
  total: number
}): CustomerOrder {
  return {
    createdAt: order.createdAt,
    id: order.id,
    items: order.items,
    status: order.status,
    total: order.total,
  }
}
