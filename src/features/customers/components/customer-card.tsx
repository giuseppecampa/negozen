"use client"

import { Ban, Check, Phone, ShoppingBag, X } from "lucide-react"
import { useTranslations } from "next-intl"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Text } from "@/components/ui/text"
import { WhatsAppLink } from "@/components/ui/whatsapp-link"
import { approveCustomer, rejectCustomer } from "@/features/customers/actions"
import { Customer } from "@/features/customers/types"
import { TenantMemberStatus } from "@/generated/prisma/enums"
import { TenantLink, useTenantRouter } from "@/i18n/tenant-navigation"
import { TENANT_ROUTES } from "@/lib/constants/routes.constants"
import { getUserDisplayName } from "@/lib/utils/user.utils"
import { dialog } from "@/services/dialog.service"
import { overlay } from "@/services/overlay.service"
import { checkActionResult } from "@/utils/action.client.utils"

function CustomerCard({ customer }: { customer: Customer }) {
  const t = useTranslations("features.customers.CustomersList")
  const tActions = useTranslations("actions.customers")
  const router = useTenantRouter()

  const title = getUserDisplayName(customer)

  function approve() {
    overlay.run(() => {
      toast.promise(
        approveCustomer(customer.id).catch(() => {}),
        {
          error: (error) => error.message,
          loading: tActions("approveLoading"),
          success: (result) => {
            checkActionResult(result)
            router.refresh()
            return tActions("approved")
          },
        }
      )
    })
  }

  async function reject() {
    const confirmed = await dialog.confirm({
      description: t("rejectConfirmDescription"),
      title: t("rejectConfirmTitle"),
      titleCancel: t("rejectConfirmCancel"),
      titleConfirm: t("rejectConfirmConfirm"),
    })
    if (!confirmed) return
    overlay.run(() => {
      toast.promise(
        rejectCustomer(customer.id).catch(() => {}),
        {
          error: (error) => error.message,
          loading: tActions("rejectLoading"),
          success: (result) => {
            checkActionResult(result)
            router.refresh()
            return tActions("rejected")
          },
        }
      )
    })
  }

  return (
    <Card className="gap-3 py-3">
      <CardHeader className="flex justify-between px-3">
        <div className="flex flex-col gap-2">
          <CardTitle className="text-base font-normal">{title}</CardTitle>
          <Text className="font-mono" tone="muted" variant="helper">
            {customer.phoneNumber.split("+39").join("+39 ")}
          </Text>
        </div>
        <div className="flex items-center gap-2">
          <WhatsAppLink
            message={t("whatsappTemplate", { name: customer.name?.trim() || title })}
            phoneNumber={customer.phoneNumber}
          />
          <Button asChild className="rounded-full" size="icon">
            <a href={`tel:${customer.phoneNumber}`}>
              <Phone />
            </a>
          </Button>
        </div>
      </CardHeader>
      {customer.status === TenantMemberStatus.REQUESTING && (
        <CardContent className="px-3">
          <Badge className="w-full" variant="warning">
            {t("pendingApproval")}
          </Badge>
        </CardContent>
      )}
      <CardFooter className="mt-auto justify-between gap-2 px-3">
        {customer.status === TenantMemberStatus.REQUESTING ? (
          <>
            <Button className="grow" onClick={reject} variant="outline">
              <X className="text-destructive" />
              {t("reject")}
            </Button>
            <Button className="grow" onClick={approve} variant="outline">
              <Check className="text-success" />
              {t("approve")}
            </Button>
          </>
        ) : (
          <>
            <Button onClick={reject} size="icon" variant="outline">
              <Ban className="text-destructive" />
            </Button>
            <Button asChild className="grow" variant="outline">
              <TenantLink
                href={`${TENANT_ROUTES.ADMIN_CUSTOMER_ORDERS}?${new URLSearchParams({ q: title }).toString()}`}
              >
                <ShoppingBag />
                {t("viewOrders")}
              </TenantLink>
            </Button>
          </>
        )}
      </CardFooter>
    </Card>
  )
}

export { CustomerCard }
