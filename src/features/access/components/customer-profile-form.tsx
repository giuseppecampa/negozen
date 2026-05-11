"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useTranslations } from "next-intl"
import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { FormInputText } from "@/components/input/input-text"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Field, FieldError, FieldGroup, FieldSet } from "@/components/ui/field"
import { updateCustomerProfile } from "@/features/access/actions"
import { CustomerProfileOutput, customerProfileSchema } from "@/features/access/schema"
import { requestTenantMembership } from "@/features/tenants/actions"
import { TenantMember, TenantMemberStatus, User } from "@/generated/prisma/browser"
import { useTenantRouter } from "@/i18n/tenant-navigation"
import { overlay } from "@/services/overlay.service"
import { checkActionResult } from "@/utils/action.client.utils"
import { hasKeys } from "@/utils/basic.utils"
import { safeString } from "@/utils/safety.utils"

type CustomerProfileFormProps = {
  tenantMember: TenantMember | null
  user: User
}

export function CustomerProfileForm({ tenantMember, user }: CustomerProfileFormProps) {
  const t = useTranslations("features.access.CustomerProfileForm")
  const tAccessActions = useTranslations("actions.access")
  const tTenantsActions = useTranslations("actions.tenants")
  const router = useTenantRouter()

  const defaultValues = {
    businessName: safeString(user.businessName),
    name: safeString(user.name),
    surname: safeString(user.surname),
  }

  const form = useForm({
    defaultValues,
    resolver: zodResolver(customerProfileSchema),
  })

  const isApproved = tenantMember?.status === TenantMemberStatus.APPROVED
  const isRequesting = tenantMember?.status === TenantMemberStatus.REQUESTING
  const isSubmitDisabled =
    hasKeys(form.formState.errors) || (isApproved && !form.formState.isDirty) || isRequesting

  const statusBadges = {
    default: {
      label: t("statusDefault"),
      variant: "warning",
    },
    [TenantMemberStatus.APPROVED]: {
      label: t("statusApproved"),
      variant: "success",
    },
    [TenantMemberStatus.REQUESTING]: {
      label: t("statusRequesting"),
      variant: "highlighted",
    },
  } as const

  const statusBadge = statusBadges[tenantMember?.status || "default"]

  async function handleSubmit(values: CustomerProfileOutput) {
    if (isApproved) {
      overlay.run(() => {
        toast.promise(
          updateCustomerProfile(values).catch(() => {}),
          {
            error: (error) => error.message,
            loading: tAccessActions("profileUpdateLoading"),
            success: (result) => {
              checkActionResult(result)
              form.reset(values)
              router.refresh()
              return result?.success
            },
          }
        )
      })
    } else {
      overlay.run(() => {
        toast.promise(
          requestTenantMembership(values).catch(() => {}),
          {
            error: (error) => error.message,
            loading: tTenantsActions("membershipRequestLoading"),
            success: (result) => {
              checkActionResult(result)
              form.reset(values)
              router.refresh()
              return result?.success
            },
          }
        )
      })
    }
  }

  useEffect(
    () => {
      if (form.formState.isSubmitted) {
        form.trigger()
      }
    },
    form.watch(["businessName", "name", "surname"])
  )

  return (
    <FieldSet className="contents">
      <form className="contents" onSubmit={form.handleSubmit(handleSubmit)}>
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>{t("title")}</CardTitle>
            <CardDescription>{t("description")}</CardDescription>
            <Badge className="mt-3" variant={statusBadge.variant}>
              {statusBadge.label}
            </Badge>
          </CardHeader>
          <CardContent>
            <FieldGroup className="grid gap-5">
              <FormInputText control={form.control} errors={null} label={t("name")} name="name" />
              <FormInputText
                control={form.control}
                errors={null}
                label={t("surname")}
                name="surname"
              />
              <FormInputText
                control={form.control}
                errors={null}
                label={t("businessName")}
                name="businessName"
              />
              <FieldError errors={[form.formState.errors.name]} />
            </FieldGroup>
          </CardContent>
          <CardFooter>
            <Field>
              <Button disabled={isSubmitDisabled} type="submit">
                {isApproved ? t("submitUpdate") : t("submitRequest")}
              </Button>
            </Field>
          </CardFooter>
        </Card>
      </form>
    </FieldSet>
  )
}
