"use client"

import { useTranslations } from "next-intl"
import { UseFormReturn } from "react-hook-form"

import { FormInputSwitch } from "@/components/input/input-switch"
import { FormInputText } from "@/components/input/input-text"
import { BackLink } from "@/components/ui/back-link"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { FieldGroup, FieldSet } from "@/components/ui/field"
import {
  CreateTenantInput,
  CreateTenantOutput,
  UpdateTenantInput,
  UpdateTenantOutput,
} from "@/features/tenants/schema"
import useIsFormDirty from "@/hooks/use-is-form-dirty"

type TenantFormProps = {
  form: UseFormReturn<
    CreateTenantInput | UpdateTenantInput,
    unknown,
    CreateTenantOutput | UpdateTenantOutput
  >
  mode: "create" | "update"
  onSubmit: (values: CreateTenantOutput | UpdateTenantOutput) => Promise<void>
}

function TenantForm({ form, mode, onSubmit }: TenantFormProps) {
  const t = useTranslations("features.tenants.TenantForm")

  const text = {
    create: {
      description: t("createDescription"),
      submit: t("createSubmit"),
      title: t("createTitle"),
    },
    update: {
      description: t("updateDescription"),
      submit: t("updateSubmit"),
      title: t("updateTitle"),
    },
  }

  const { isSubmitted, isValid } = form.formState
  const isDirty = useIsFormDirty(form)

  return (
    <FieldSet className="contents">
      <form className="contents" onSubmit={form.handleSubmit(onSubmit)}>
        <Card className="w-full">
          <CardHeader>
            <CardTitle>{text[mode].title}</CardTitle>
            <CardDescription>{text[mode].description}</CardDescription>
          </CardHeader>
          <CardContent>
            <FieldGroup className="grid gap-x-6 gap-y-2 md:grid-cols-12">
              <FormInputText
                autoFocus
                className="col-span-full md:col-span-4"
                control={form.control}
                label={t("slug")}
                name="slug"
                required
              />
              <FormInputText
                className="col-span-full md:col-span-4"
                control={form.control}
                label={t("name")}
                name="name"
                required
              />
              <FormInputText
                className="col-span-full md:col-span-4"
                control={form.control}
                label={t("email")}
                name="email"
                type="email"
              />
              <FormInputText
                className="col-span-full md:col-span-6"
                control={form.control}
                label={t("address")}
                name="address"
              />
              <FormInputText
                className="col-span-full md:col-span-3"
                control={form.control}
                label={t("phoneNumber1")}
                name="phoneNumber1"
                placeholder={t("phonePlaceholder")}
              />
              <FormInputText
                className="col-span-full md:col-span-3"
                control={form.control}
                label={t("phoneNumber2")}
                name="phoneNumber2"
                placeholder={t("phonePlaceholder")}
              />
              <FormInputText
                className="col-span-full md:col-span-4"
                control={form.control}
                label={t("openingHours")}
                name="openingHours"
                placeholder={t("openingHoursPlaceholder")}
              />
              <FormInputText
                className="col-span-full md:col-span-8"
                control={form.control}
                label={t("logoUrl")}
                name="logoUrl"
              />
              <FormInputSwitch
                className="col-span-full md:col-span-full"
                control={form.control}
                errors={null}
                label={t("isApprovalRequired")}
                name="isApprovalRequired"
              />
            </FieldGroup>
          </CardContent>
          <CardFooter className="flex justify-end gap-3">
            <BackLink variant="outline">{t("cancel")}</BackLink>
            <Button disabled={isSubmitted ? !isValid : mode === "update" && !isDirty} type="submit">
              {text[mode].submit}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </FieldSet>
  )
}

export { TenantForm }
