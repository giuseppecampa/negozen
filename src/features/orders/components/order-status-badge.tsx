"use client"

import { VariantProps } from "class-variance-authority"
import { useTranslations } from "next-intl"

import { Badge, badgeVariants } from "@/components/ui/badge"
import { OrderStatus } from "@/generated/prisma/enums"

const STATUS_VARIANTS: Record<OrderStatus, VariantProps<typeof badgeVariants>["variant"]> = {
  ACCEPTED: "success",
  CLOSED: "highlighted",
  OPEN: "warning",
  REJECTED: "destructive",
}

function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const tStatus = useTranslations("enums.OrderStatus")
  return <Badge variant={STATUS_VARIANTS[status]}>{tStatus(status)}</Badge>
}

export { OrderStatusBadge }
