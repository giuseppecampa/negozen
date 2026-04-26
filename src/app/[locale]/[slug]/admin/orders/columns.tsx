"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Check, Eye, X } from "lucide-react"
import { useTranslations } from "next-intl"
import { useState, useTransition } from "react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { DataTableSortingColumn } from "@/components/ui/data-table"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import { Loader } from "@/components/ui/loader"
import { Text } from "@/components/ui/text"
import { updateOrderStatus } from "@/features/orders/actions"
import { OrderCard } from "@/features/orders/components/order-card"
import { OrderItem } from "@/generated/prisma/browser"
import { OrderStatus } from "@/generated/prisma/enums"
import { useTenantRouter } from "@/i18n/tenant-navigation"
import { dialog } from "@/services/dialog.service"
import { checkActionResult } from "@/utils/action.client.utils"
import { formatAmount } from "@/utils/format.utils"
import { cn } from "@/utils/tailwind.utils"

type OrderRow = {
  createdAt: Date
  customer: {
    businessName: null | string
    name: null | string
    phoneNumber: string
    surname: null | string
  }
  id: string
  items: OrderItem[]
  itemsCount: number
  status: OrderStatus
  total: number
}

const STATUS_VARIANTS: Record<OrderStatus, "default" | "destructive" | "highlighted" | "success"> =
  {
    ACCEPTED: "success",
    CLOSED: "default",
    OPEN: "highlighted",
    REJECTED: "destructive",
  }

function getCustomerFullName(customer: OrderRow["customer"]) {
  return [customer.name, customer.surname, customer.businessName].filter(Boolean).join(" ")
}

function StatusCell({ status }: { status: OrderStatus }) {
  const t = useTranslations("enums.OrderStatus")
  return <Badge variant={STATUS_VARIANTS[status]}>{t(status)}</Badge>
}

function DetailCell({ order }: { order: OrderRow }) {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <Drawer direction="right" onOpenChange={setIsOpen} open={isOpen}>
      <Button onClick={() => setIsOpen(true)} size="table" variant="outline">
        <Eye />
        {"Dettagli"}
      </Button>
      <DrawerContent className="data-[vaul-drawer-direction=right]:w-full data-[vaul-drawer-direction=right]:sm:max-w-md">
        <DrawerHeader>
          <div className="flex items-center gap-3">
            <DrawerClose className={cn(buttonVariants({ size: "icon-lg", variant: "ghost" }))}>
              <X />
            </DrawerClose>
            <div className="flex flex-col gap-0.5">
              <DrawerTitle>{"Dettaglio ordine"}</DrawerTitle>
              <DrawerDescription>{getCustomerFullName(order.customer)}</DrawerDescription>
            </div>
          </div>
        </DrawerHeader>
        <div className="flex-1 overflow-y-auto p-4 pt-0">
          <OrderCard order={order} />
        </div>
      </DrawerContent>
    </Drawer>
  )
}

function ActionsCell({ order }: { order: OrderRow }) {
  const router = useTenantRouter()
  const [isPending, startTransition] = useTransition()

  async function transition(nextStatus: OrderStatus, loading: string, success: string) {
    if (nextStatus === OrderStatus.REJECTED) {
      const confirmed = await dialog.confirm({
        description: `Confermi di voler rifiutare l'ordine di ${getCustomerFullName(order.customer)}?`,
        title: "Rifiuto dell’ordine",
        titleCancel: "No, annulla",
        titleConfirm: "Sì, rifiuta l’ordine",
      })
      if (!confirmed) return
    }
    toast.promise(
      updateOrderStatus(order.id, nextStatus).catch(() => {}),
      {
        error: (error) => error.message,
        loading,
        success: (result) => {
          checkActionResult(result)
          startTransition(router.refresh)
          return success
        },
      }
    )
  }

  if (isPending) {
    return <Loader className="size-4" />
  }

  return (
    <div className="flex gap-2">
      <DetailCell order={order} />
      {order.status === OrderStatus.OPEN && (
        <>
          <Button
            onClick={() =>
              transition(OrderStatus.REJECTED, "Rifiuto in corso...", "Ordine rifiutato")
            }
            size="table"
            variant="outline"
          >
            <X className="text-destructive" />
            {"Rifiuta"}
          </Button>
          <Button
            onClick={() =>
              transition(OrderStatus.ACCEPTED, "Accettazione in corso...", "Ordine accettato")
            }
            size="table"
            variant="outline"
          >
            <Check className="text-success" />
            {"Accetta"}
          </Button>
        </>
      )}
      {order.status === OrderStatus.ACCEPTED && (
        <Button
          onClick={() =>
            transition(OrderStatus.CLOSED, "Completamento in corso...", "Ordine completato")
          }
          size="table"
          variant="outline"
        >
          <Check className="text-success" />
          {"Completa"}
        </Button>
      )}
    </div>
  )
}

export const columns: ColumnDef<OrderRow>[] = [
  {
    accessorKey: "status",
    cell: (ctx) => <StatusCell status={ctx.getValue<OrderStatus>()} />,
    enableColumnFilter: true,
    header: "Stato",
    size: 130,
  },
  {
    ...DataTableSortingColumn<OrderRow>("Data"),
    accessorKey: "createdAt",
    cell: (ctx) => ctx.getValue<Date>().toLocaleDateString("it-IT"),
    size: 120,
  },
  {
    ...DataTableSortingColumn<OrderRow>("Cliente"),
    accessorKey: "customer",
    cell: (ctx) => (
      <div className="flex flex-col">
        <Text as="span" className="truncate">
          {getCustomerFullName(ctx.row.original.customer)}
        </Text>
      </div>
    ),
    enableResizing: true,
    size: 220,
  },
  {
    accessorKey: "itemsCount",
    header: "Articoli",
    size: 90,
  },
  {
    ...DataTableSortingColumn<OrderRow>("Totale"),
    accessorKey: "total",
    cell: (ctx) => `${formatAmount(ctx.getValue<number>(), 2)}€`,
    size: 120,
  },
  {
    cell: (ctx) => <ActionsCell order={ctx.row.original} />,
    header: "Azioni",
    id: "actions",
    size: 300,
  },
]
