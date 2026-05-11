"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useTranslations } from "next-intl"
import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { createTenant } from "@/features/tenants/actions"
import { CreateTenantOutput, createTenantSchema } from "@/features/tenants/schema"
import { overlay } from "@/services/overlay.service"
import { checkActionResult } from "@/utils/action.client.utils"

import { TenantForm } from "./tenant-form"

function TenantCreateView() {
  const tActions = useTranslations("actions.tenants")

  const form = useForm({
    defaultValues: {
      address: "",
      email: "",
      logoUrl: "",
      name: "",
      openingHours: "",
      phoneNumber1: "",
      phoneNumber2: "",
      slug: "",
    },
    resolver: zodResolver(createTenantSchema),
  })

  useEffect(form.reset, [])

  async function handleCreate(values: CreateTenantOutput) {
    overlay.run(() => {
      toast.promise(
        createTenant(values).catch(() => {}),
        {
          error: (error) => error.message,
          loading: tActions("createLoading"),
          success: (result) => {
            checkActionResult(result)
            return tActions("created")
          },
        }
      )
    })
  }

  return (
    <div className="mt-header flex justify-center p-4">
      <TenantForm form={form as never} mode="create" onSubmit={handleCreate as never} />
    </div>
  )
}

export { TenantCreateView }
