import { OrderItem, OrderStatus } from "@/generated/prisma/browser"

export type CustomerOrder = {
  createdAt: Date
  id: string
  items: OrderItem[]
  status: OrderStatus
  total: number
}

export type Order = {
  createdAt: Date
  customer: {
    businessName: string | null
    id: string
    name: string | null
    phoneNumber: string
    surname: string | null
  }
  id: string
  items: OrderItem[]
  status: OrderStatus
  total: number
}
