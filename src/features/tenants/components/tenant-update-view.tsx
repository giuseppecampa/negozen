"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useTranslations } from "next-intl"
import { useEffect } from "react"
import { useForm } from "react-hook-form"

import { updateTenant } from "@/features/tenants/actions"
import { tenantAdapter, UpdateTenantOutput, updateTenantSchema } from "@/features/tenants/schema"
import { Tenant } from "@/generated/prisma/browser"
import { useActionTransition } from "@/hooks/use-action-transition"

import { TenantForm } from "./tenant-form"

function TenantUpdateView({ tenant }: { tenant: Tenant }) {
  const tActions = useTranslations("actions.tenants")
  const { run } = useActionTransition()

  const form = useForm({
    defaultValues: tenantAdapter.toForm(tenant),
    resolver: zodResolver(updateTenantSchema),
  })

  useEffect(form.reset, [])

  async function handleUpdate(values: UpdateTenantOutput) {
    run(() => updateTenant(values), {
      loading: tActions("updateLoading"),
      redirect: true,
      success: tActions("updated"),
    })
  }

  return (
    <div className="flex justify-center p-2">
      <TenantForm form={form as never} mode="update" onSubmit={handleUpdate as never} />
    </div>
  )
}

export { TenantUpdateView }
