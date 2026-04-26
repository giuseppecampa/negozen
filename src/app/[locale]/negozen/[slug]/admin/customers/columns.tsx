"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Check, X } from "lucide-react"
import { useTranslations } from "next-intl"
import { useTransition } from "react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DataTableSortingColumn } from "@/components/ui/data-table"
import { Loader } from "@/components/ui/loader"
import { approveCustomer, rejectCustomer } from "@/features/customers/actions"
import { TenantMember } from "@/generated/prisma/browser"
import { TenantMemberStatus } from "@/generated/prisma/enums"
import { useTenantRouter } from "@/i18n/tenant-navigation"
import { dialog } from "@/services/dialog.service"
import { checkActionResult } from "@/utils/action.client.utils"

function StatusCell({ status }: { status: TenantMemberStatus }) {
  const t = useTranslations("enums.TenantMemberStatus")
  return (
    <Badge variant={status === TenantMemberStatus.APPROVED ? "success" : "highlighted"}>
      {t(status)}
    </Badge>
  )
}

function ActionsCell({ id, status }: { id: string; status: TenantMemberStatus }) {
  const router = useTenantRouter()
  const [isPending, startTransition] = useTransition()

  function approve() {
    toast.promise(
      approveCustomer(id).catch(() => {}),
      {
        error: (error) => error.message,
        loading: "Approvazione in corso...",
        success: (result) => {
          checkActionResult(result)
          startTransition(router.refresh)
          return "Cliente approvato"
        },
      }
    )
  }

  async function reject() {
    const confirmed = await dialog.confirm({
      description: "Confermi di voler bloccare il cliente?",
      title: "Blocco del cliente",
      titleCancel: "No, annulla",
      titleConfirm: "Sì, blocca il cliente",
    })
    if (!confirmed) return
    toast.promise(
      rejectCustomer(id).catch(() => {}),
      {
        error: (error) => error.message,
        loading: "Blocco in corso...",
        success: (result) => {
          checkActionResult(result)
          startTransition(router.refresh)
          return "Cliente bloccato"
        },
      }
    )
  }

  if (isPending) {
    return <Loader className="size-4" />
  }

  return (
    <div className="flex gap-2">
      <Button onClick={reject} size="table" variant="outline">
        <X className="text-destructive" />
        {"Blocca"}
      </Button>
      {status === TenantMemberStatus.REQUESTING && (
        <Button onClick={approve} size="table" variant="outline">
          <Check className="text-success" />
          {"Approva"}
        </Button>
      )}
    </div>
  )
}

export const columns: ColumnDef<TenantMember>[] = [
  {
    accessorKey: "status",
    cell: (ctx) => <StatusCell status={ctx.getValue<TenantMemberStatus>()} />,
    enableColumnFilter: true,
    header: "Stato",
    size: 130,
  },
  {
    ...DataTableSortingColumn<TenantMember>("Nome"),
    accessorKey: "name",
    enableResizing: true,
    size: 150,
  },
  {
    ...DataTableSortingColumn<TenantMember>("Cognome"),
    accessorKey: "surname",
    enableResizing: true,
    size: 150,
  },
  {
    accessorKey: "businessName",
    enableResizing: true,
    ...DataTableSortingColumn<TenantMember>("Azienda"),
    size: 180,
  },
  {
    accessorKey: "phoneNumber",
    enableResizing: true,
    header: "Telefono",
    size: 150,
  },
  {
    ...DataTableSortingColumn<TenantMember>("Data di registrazione"),
    accessorKey: "createdAt",
    cell: (ctx) => ctx.getValue<Date>().toLocaleDateString("it-IT"),
    size: 130,
  },
  {
    cell: (ctx) => <ActionsCell id={ctx.row.original.id} status={ctx.row.original.status} />,
    header: "Azioni",
    id: "actions",
    size: 220,
  },
]
