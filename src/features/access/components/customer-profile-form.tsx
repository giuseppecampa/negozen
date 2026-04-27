"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect, useTransition } from "react"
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
import { requestTenantMembership } from "@/features/tenants/actions"
import { TenantMember, TenantMemberStatus, User } from "@/generated/prisma/browser"
import { useTenantRouter } from "@/i18n/tenant-navigation"
import { checkActionResult } from "@/utils/action.client.utils"
import { hasKeys } from "@/utils/basic.utils"
import { safeString } from "@/utils/safety.utils"

import { updateCustomerProfile } from "../actions"
import { CustomerProfileOutput, customerProfileSchema } from "../schema"

type CustomerProfileFormProps = {
  tenantMember: TenantMember | null
  user: User
}

export function CustomerProfileForm({ tenantMember, user }: CustomerProfileFormProps) {
  const router = useTenantRouter()
  const [isPending, startTransition] = useTransition()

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
    hasKeys(form.formState.errors) ||
    (isApproved && !form.formState.isDirty) ||
    isRequesting ||
    isPending

  const statusBadges = {
    default: {
      label: "Devi ancora inviare la richiesta di approvazione",
      variant: "warning",
    },
    [TenantMemberStatus.APPROVED]: {
      label: "Il tuo account è stato approvato",
      variant: "success",
    },
    [TenantMemberStatus.REQUESTING]: {
      label: "Il tuo account è in attesa di approvazione",
      variant: "highlighted",
    },
  } as const

  const statusBadge = statusBadges[tenantMember?.status || "default"]

  async function handleSubmit(values: CustomerProfileOutput) {
    if (isApproved) {
      toast.promise(() => updateCustomerProfile(values), {
        error: (error) => error.message,
        loading: "Aggiornamento in corso...",
        success: (result) => {
          checkActionResult(result)
          form.reset(values)
          startTransition(router.refresh)
          return result.success
        },
      })
    } else {
      toast.promise(() => requestTenantMembership(values), {
        error: (error) => error.message,
        loading: "Invio della richiesta in corso...",
        success: (result) => {
          checkActionResult(result)
          form.reset(values)
          startTransition(router.refresh)
          return result.success
        },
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
            <CardTitle>{"Come ti chiami?"}</CardTitle>
            <CardDescription>{"Qui puoi completare o aggiornare il tuo profilo"}</CardDescription>
            <Badge className="mt-3" variant={statusBadge.variant}>
              {statusBadge.label}
            </Badge>
          </CardHeader>
          <CardContent>
            <FieldGroup className="grid gap-5">
              <FormInputText control={form.control} errors={null} label="Nome" name="name" />
              <FormInputText control={form.control} errors={null} label="Cognome" name="surname" />
              <FormInputText
                control={form.control}
                errors={null}
                label="Ragione sociale"
                name="businessName"
              />
              <FieldError errors={[form.formState.errors.name]} />
            </FieldGroup>
          </CardContent>
          <CardFooter>
            <Field>
              <Button disabled={isSubmitDisabled} type="submit">
                {isApproved ? "Aggiorna" : "Richiedi approvazione"}
              </Button>
            </Field>
          </CardFooter>
        </Card>
      </form>
    </FieldSet>
  )
}
