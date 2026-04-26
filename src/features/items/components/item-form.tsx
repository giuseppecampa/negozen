"use client"

import { ArrowLeft } from "lucide-react"
import { UseFormReturn, useWatch } from "react-hook-form"
import { toast } from "sonner"

import { FormInputAutocomplete } from "@/components/input/input-autocomplete"
import { InputFile, InputFileChip } from "@/components/input/input-file"
import { FormInputSwitch } from "@/components/input/input-switch"
import { FormInputText } from "@/components/input/input-text"
import { FormInputTextarea } from "@/components/input/input-textarea"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Field, FieldGroup, FieldSet } from "@/components/ui/field"
import { InputGroupText } from "@/components/ui/input-group"
import {
  CreateItemInput,
  CreateItemOutput,
  UpdateItemInput,
  UpdateItemOutput,
} from "@/features/items/schema"
import useIsFormDirty from "@/hooks/use-is-form-dirty"
import { TenantBackLink } from "@/i18n/tenant-navigation"
import { convertImageToWebp, getImageSize } from "@/utils/input.utils"

type ItemFormProps = {
  brands: string[]
  categories: string[]
  form: UseFormReturn<
    CreateItemInput | UpdateItemInput,
    unknown,
    CreateItemOutput | UpdateItemOutput
  >
  mode: "create" | "update"
  onSubmit: (values: CreateItemOutput | UpdateItemOutput) => Promise<void>
}

function ItemForm({ brands, categories, form, mode, onSubmit }: ItemFormProps) {
  const text = {
    create: {
      description: "Qui puoi creare un nuovo articolo per il tuo negozio online.",
      submit: "Crea articolo",
      title: "Crea articolo",
    },
    update: {
      description: "Qui puoi aggiornare l’articolo selezionato.",
      submit: "Aggiorna articolo",
      title: "Aggiorna articolo",
    },
  }

  const { isSubmitted, isValid } = form.formState
  const currentValues = useWatch({ control: form.control })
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
            <FieldGroup className="grid grid-cols-2 gap-x-6 gap-y-2 md:grid-cols-12">
              <FormInputText
                autoFocus
                className="col-span-full md:col-span-4"
                control={form.control}
                label="Nome"
                name="name"
                required
              />
              <FormInputAutocomplete
                className="col-span-full md:col-span-4"
                control={form.control}
                isRequired
                label="Categoria"
                name="category"
                suggestions={categories.map((category) => ({ label: category, value: category }))}
              />
              <FormInputAutocomplete
                className="col-span-full md:col-span-4"
                control={form.control}
                isRequired
                label="Brand"
                name="brand"
                suggestions={brands.map((brand) => ({ label: brand, value: brand }))}
              />
              <FormInputText
                addons={[{ align: "inline-start", children: <InputGroupText>€</InputGroupText> }]}
                className="md:col-span-3"
                control={form.control}
                label="Prezzo"
                name="price"
                type="number"
              />
              <FormInputText
                addons={[{ align: "inline-end", children: <InputGroupText>%</InputGroupText> }]}
                className="md:col-span-3"
                control={form.control}
                label="Sconto"
                name="discount"
                type="number"
              />
              <FormInputText
                addons={[{ align: "inline-end", children: <InputGroupText>%</InputGroupText> }]}
                className="md:col-span-3"
                control={form.control}
                label="IVA"
                name="vat"
                type="number"
              />
              <FormInputText
                className="md:col-span-3"
                control={form.control}
                label="Pezzi per confezione"
                name="packagingSize"
                type="number"
              />
              <FormInputTextarea
                className="col-span-full"
                control={form.control}
                label="Descrizione"
                name="description"
              />
              <FormInputSwitch
                className="col-span-full"
                control={form.control}
                label="Disponibile"
                name="available"
              />
              <InputFile
                accept="image/*"
                className="col-span-full"
                id="image"
                onFilesSelect={async (files) => {
                  const file = files?.[0]
                  if (!file) {
                    toast.error("Seleziona un’immagine.")
                    return
                  }
                  try {
                    const { height, width } = await getImageSize(file)
                    if (Math.max(width, height) > 1.3 * Math.min(width, height)) {
                      toast.info("Si consiglia di caricare un’immagine più squadrata.")
                    }
                    form.setValue("image", await convertImageToWebp(file))
                  } catch {
                    toast.error("Sì è verificato un errore nel processamento dell’immagine.")
                  }
                }}
                title="Trascina qui un’immagine"
              />
            </FieldGroup>
          </CardContent>
          <CardFooter>
            <Field orientation="responsive">
              <InputFileChip
                className="mr-auto"
                file={currentValues.image ?? null}
                onRemove={() => form.setValue("image", undefined)}
              />
              <TenantBackLink variant="outline">
                <ArrowLeft />
                {"Indietro"}
              </TenantBackLink>
              <Button
                disabled={isSubmitted ? !isValid : mode === "update" && !isDirty}
                type="submit"
              >
                {text[mode].submit}
              </Button>
            </Field>
          </CardFooter>
        </Card>
      </form>
    </FieldSet>
  )
}

export { ItemForm }
