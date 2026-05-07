"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useTranslations } from "next-intl"
import { useEffect } from "react"
import { useForm } from "react-hook-form"

import { createTenant } from "@/features/tenants/actions"
import { CreateTenantOutput, createTenantSchema } from "@/features/tenants/schema"
import { useActionTransition } from "@/hooks/use-action-transition"

import { TenantForm } from "./tenant-form"

function TenantCreateView() {
  const tActions = useTranslations("actions.tenants")
  const { run } = useActionTransition()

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
    run(() => createTenant(values), {
      loading: tActions("createLoading"),
      redirect: true,
      success: tActions("created"),
    })
  }

  return (
    <div className="mt-header flex justify-center p-4">
      <TenantForm form={form as never} mode="create" onSubmit={handleCreate as never} />
    </div>
  )
}

export { TenantCreateView }
