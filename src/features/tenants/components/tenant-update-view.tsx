"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useTranslations } from "next-intl"
import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { updateTenant } from "@/features/tenants/actions"
import { tenantAdapter, UpdateTenantOutput, updateTenantSchema } from "@/features/tenants/schema"
import { Tenant } from "@/generated/prisma/browser"
import { useRouter } from "@/i18n/navigation"
import { overlay } from "@/services/overlay.service"
import { checkActionResult } from "@/utils/action.client.utils"

import { TenantForm } from "./tenant-form"

function TenantUpdateView({ tenant }: { tenant: Tenant }) {
  const tActions = useTranslations("actions.tenants")
  const router = useRouter()

  const form = useForm({
    defaultValues: tenantAdapter.toForm(tenant),
    resolver: zodResolver(updateTenantSchema),
  })

  useEffect(form.reset, [])

  async function handleUpdate(values: UpdateTenantOutput) {
    overlay.run(() => {
      toast.promise(
        updateTenant(values).catch(() => {}),
        {
          error: (error) => error.message,
          loading: tActions("updateLoading"),
          success: (result) => {
            checkActionResult(result)
            router.refresh()
            return tActions("updated")
          },
        }
      )
    })
  }

  return <TenantForm form={form as never} mode="update" onSubmit={handleUpdate as never} />
}

export { TenantUpdateView }
