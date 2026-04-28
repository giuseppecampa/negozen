"use client"

import { Check, X } from "lucide-react"
import { useTranslations } from "next-intl"
import { useTransition } from "react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader } from "@/components/ui/loader"
import { approveCustomer, rejectCustomer } from "@/features/customers/actions"
import { TenantMemberStatus } from "@/generated/prisma/enums"
import { useTenantRouter } from "@/i18n/tenant-navigation"
import { getUserDisplayName } from "@/lib/utils/user.utils"
import { dialog } from "@/services/dialog.service"
import { checkActionResult } from "@/utils/action.client.utils"

type CustomerCardCustomer = {
  businessName: null | string
  createdAt: Date
  id: string
  name: null | string
  phoneNumber: string
  status: TenantMemberStatus
  surname: null | string
}

function CustomerCard({ customer }: { customer: CustomerCardCustomer }) {
  const router = useTenantRouter()
  const [isPending, startTransition] = useTransition()
  const t = useTranslations("features.customers.CustomersList")
  const tStatus = useTranslations("enums.TenantMemberStatus")
  const tActions = useTranslations("actions.customers")

  const title = getUserDisplayName(customer)

  function approve() {
    toast.promise(
      approveCustomer(customer.id).catch(() => {}),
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
      rejectCustomer(customer.id).catch(() => {}),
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

  return (
    <Card className="gap-4 py-4">
      <CardHeader className="px-3">
        <div className="flex items-start justify-between">
          <a
            className="hover:text-highlighted w-fit font-mono text-sm font-medium transition-colors"
            href={`tel:${customer.phoneNumber}`}
          >
            {customer.phoneNumber.split("+39").join("+39 ")}
          </a>
          <Badge
            variant={customer.status === TenantMemberStatus.APPROVED ? "success" : "highlighted"}
          >
            {tStatus(customer.status)}
          </Badge>
        </div>
        <CardTitle className="text-base font-normal">{title}</CardTitle>
      </CardHeader>
      <CardFooter className="justify-between gap-2 px-3">
        {isPending ? (
          <Loader className="size-4" />
        ) : (
          <>
            <Button onClick={reject} size="sm" variant="outline">
              <X className="text-destructive" />
              {t("reject")}
            </Button>
            {customer.status === TenantMemberStatus.REQUESTING && (
              <Button onClick={approve} size="sm" variant="outline">
                <Check className="text-success" />
                {t("approve")}
              </Button>
            )}
          </>
        )}
      </CardFooter>
    </Card>
  )
}

export { CustomerCard, type CustomerCardCustomer }
