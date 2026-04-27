"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Check, X } from "lucide-react"
import { useFormatter, useTranslations } from "next-intl"
import { useTransition } from "react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DataTable, DataTableSortingColumn } from "@/components/ui/data-table"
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

function DateCell({ date }: { date: Date }) {
  const format = useFormatter()
  return <>{format.dateTime(date, { day: "2-digit", month: "2-digit", year: "numeric" })}</>
}

function ActionsCell({ id, status }: { id: string; status: TenantMemberStatus }) {
  const router = useTenantRouter()
  const [isPending, startTransition] = useTransition()
  const t = useTranslations("pages.AdminCustomers")
  const tActions = useTranslations("actions.customers")

  function approve() {
    toast.promise(
      approveCustomer(id).catch(() => {}),
      {
        error: (error) => error.message,
        loading: tActions("approveLoading"),
        success: (result) => {
          checkActionResult(result)
          startTransition(router.refresh)
          return tActions("approved")
        },
      }
    )
  }

  async function reject() {
    const confirmed = await dialog.confirm({
      description: t("rejectConfirmDescription"),
      title: t("rejectConfirmTitle"),
      titleCancel: t("rejectConfirmCancel"),
      titleConfirm: t("rejectConfirmConfirm"),
    })
    if (!confirmed) return
    toast.promise(
      rejectCustomer(id).catch(() => {}),
      {
        error: (error) => error.message,
        loading: tActions("rejectLoading"),
        success: (result) => {
          checkActionResult(result)
          startTransition(router.refresh)
          return tActions("rejected")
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
        {t("reject")}
      </Button>
      {status === TenantMemberStatus.REQUESTING && (
        <Button onClick={approve} size="table" variant="outline">
          <Check className="text-success" />
          {t("approve")}
        </Button>
      )}
    </div>
  )
}

function useCustomersColumns(): ColumnDef<TenantMember>[] {
  const t = useTranslations("pages.AdminCustomers")
  return [
    {
      accessorKey: "status",
      cell: (ctx) => <StatusCell status={ctx.getValue<TenantMemberStatus>()} />,
      enableColumnFilter: true,
      header: t("columnStatus"),
      size: 130,
    },
    {
      ...DataTableSortingColumn<TenantMember>(t("columnName")),
      accessorKey: "name",
      enableResizing: true,
      size: 150,
    },
    {
      ...DataTableSortingColumn<TenantMember>(t("columnSurname")),
      accessorKey: "surname",
      enableResizing: true,
      size: 150,
    },
    {
      accessorKey: "businessName",
      enableResizing: true,
      ...DataTableSortingColumn<TenantMember>(t("columnBusinessName")),
      size: 180,
    },
    {
      accessorKey: "phoneNumber",
      enableResizing: true,
      header: t("columnPhoneNumber"),
      size: 150,
    },
    {
      ...DataTableSortingColumn<TenantMember>(t("columnRegistrationDate")),
      accessorKey: "createdAt",
      cell: (ctx) => <DateCell date={ctx.getValue<Date>()} />,
      size: 130,
    },
    {
      cell: (ctx) => <ActionsCell id={ctx.row.original.id} status={ctx.row.original.status} />,
      header: t("columnActions"),
      id: "actions",
      size: 220,
    },
  ]
}

function CustomersDataTable({ dataKey }: { dataKey: string }) {
  const columns = useCustomersColumns()
  return <DataTable columnPinning={{ left: ["select"] }} columns={columns} dataKey={dataKey} />
}

export { CustomersDataTable }
