"use client"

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
  const text = {
    create: {
      description: "Qui puoi creare un nuovo tenant.",
      submit: "Crea tenant",
      title: "Crea tenant",
    },
    update: {
      description: "Qui puoi modificare i dati del tenant.",
      submit: "Aggiorna tenant",
      title: "Modifica tenant",
    },
  }

  const { isSubmitted, isValid } = form.formState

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
                label="Slug"
                name="slug"
                required
              />
              <FormInputText
                className="col-span-full md:col-span-4"
                control={form.control}
                label="Nome"
                name="name"
                required
              />
              <FormInputText
                className="col-span-full md:col-span-4"
                control={form.control}
                label="Email"
                name="email"
                type="email"
              />
              <FormInputText
                className="col-span-full md:col-span-6"
                control={form.control}
                label="Indirizzo"
                name="address"
              />
              <FormInputText
                className="col-span-full md:col-span-3"
                control={form.control}
                label="Telefono 1"
                name="phoneNumber1"
                placeholder="+39 000 000 0000"
              />
              <FormInputText
                className="col-span-full md:col-span-3"
                control={form.control}
                label="Telefono 2"
                name="phoneNumber2"
                placeholder="+39 000 000 0000"
              />
              <FormInputText
                className="col-span-full md:col-span-4"
                control={form.control}
                label="Orari di apertura"
                name="openingHours"
                placeholder="Lun-Ven 09:00-18:00"
              />
              <FormInputText
                className="col-span-full md:col-span-8"
                control={form.control}
                label="URL logo"
                name="logoUrl"
              />
              <FormInputSwitch
                className="col-span-full md:col-span-full"
                control={form.control}
                errors={null}
                label="Richiedi approvazione per visualizzare i prezzi"
                name="isApprovalRequired"
              />
            </FieldGroup>
          </CardContent>
          <CardFooter className="flex justify-end gap-3">
            <BackLink variant="outline">{"Annulla"}</BackLink>
            <Button disabled={isSubmitted && !isValid} type="submit">
              {text[mode].submit}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </FieldSet>
  )
}

export { TenantForm }
