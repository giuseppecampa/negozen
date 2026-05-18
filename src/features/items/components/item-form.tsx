"use client"

import { ArrowLeft } from "lucide-react"
import { useTranslations } from "next-intl"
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
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Field, FieldGroup, FieldSet } from "@/components/ui/field"
import { InputGroupText } from "@/components/ui/input-group"
import { AiItemSuggestion } from "@/features/items/actions.ai"
import {
  CreateItemInput,
  CreateItemOutput,
  UpdateItemInput,
  UpdateItemOutput,
} from "@/features/items/schema"
import useIsFormDirty from "@/hooks/use-is-form-dirty"
import { TenantBackLink } from "@/i18n/tenant-navigation"
import { convertImageToWebp, getImageSize } from "@/utils/input.utils"

import { ItemAiSuggestButton } from "./item-ai-suggest-button"

type ItemFormProps = {
  brands: string[]
  categories: string[]
  form: UseFormReturn<
    CreateItemInput | UpdateItemInput,
    unknown,
    CreateItemOutput | UpdateItemOutput
  >
  isPlatformOwner: boolean
  mode: "create" | "update"
  onSubmit: (values: CreateItemOutput | UpdateItemOutput) => Promise<void>
}

function ItemForm({ brands, categories, form, isPlatformOwner, mode, onSubmit }: ItemFormProps) {
  const t = useTranslations("features.items.ItemForm")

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
  const currentValues = useWatch({ control: form.control })
  const isDirty = useIsFormDirty(form)

  function applyAiSuggestion(suggestion: AiItemSuggestion) {
    const fields = ["name", "description", "category", "brand"] as const
    const current = form.getValues()
    fields.forEach((field) => {
      const value = suggestion[field]
      if (!value) return
      if (mode === "update" && current[field].toString().trim()) return
      form.setValue(field, value, { shouldDirty: true, shouldValidate: true })
    })
  }

  return (
    <FieldSet className="contents">
      <form className="contents" onSubmit={form.handleSubmit(onSubmit)}>
        <Card className="w-full">
          <CardHeader>
            <CardTitle>{text[mode].title}</CardTitle>
            <CardDescription>{text[mode].description}</CardDescription>
            {isPlatformOwner && (
              <CardAction>
                <ItemAiSuggestButton onSuggestion={applyAiSuggestion} />
              </CardAction>
            )}
          </CardHeader>
          <CardContent>
            <FieldGroup className="grid grid-cols-2 gap-x-6 gap-y-2 md:grid-cols-30">
              <FormInputText
                autoFocus
                className="col-span-full md:col-span-10"
                control={form.control}
                label={t("name")}
                name="name"
                required
              />
              <FormInputAutocomplete
                className="col-span-full md:col-span-10"
                control={form.control}
                isRequired
                label={t("category")}
                name="category"
                suggestions={categories.map((category) => ({ label: category, value: category }))}
              />
              <FormInputAutocomplete
                className="col-span-full md:col-span-10"
                control={form.control}
                isRequired
                label={t("brand")}
                name="brand"
                suggestions={brands.map((brand) => ({ label: brand, value: brand }))}
              />
              <FormInputText
                addons={[{ align: "inline-start", children: <InputGroupText>€</InputGroupText> }]}
                className="md:col-span-15 xl:col-span-6"
                control={form.control}
                label={t("price")}
                name="price"
                type="number"
              />
              <FormInputText
                addons={[{ align: "inline-start", children: <InputGroupText>€</InputGroupText> }]}
                className="md:col-span-15 xl:col-span-6"
                control={form.control}
                label={t("excise")}
                name="excise"
                type="number"
              />
              <FormInputText
                addons={[{ align: "inline-end", children: <InputGroupText>%</InputGroupText> }]}
                className="md:col-span-10 xl:col-span-6"
                control={form.control}
                label={t("discount")}
                name="discount"
                type="number"
              />
              <FormInputText
                addons={[{ align: "inline-end", children: <InputGroupText>%</InputGroupText> }]}
                className="md:col-span-10 xl:col-span-6"
                control={form.control}
                label={t("vat")}
                name="vat"
                type="number"
              />
              <FormInputText
                className="col-span-full md:col-span-10 xl:col-span-6"
                control={form.control}
                label={t("packagingSize")}
                name="packagingSize"
                type="number"
              />
              <FormInputTextarea
                className="col-span-full"
                control={form.control}
                label={t("description")}
                name="description"
              />
              <FormInputSwitch
                className="col-span-full"
                control={form.control}
                label={t("available")}
                name="available"
              />
              <InputFile
                accept="image/*"
                className="col-span-full"
                id="image"
                onFilesSelect={async (files) => {
                  const file = files?.[0]
                  if (!file) {
                    toast.error(t("imageRequired"))
                    return
                  }
                  try {
                    const { height, width } = await getImageSize(file)
                    if (Math.max(width, height) > 1.3 * Math.min(width, height)) {
                      toast.info(t("imageNotSquareWarning"))
                    }
                    form.setValue("image", await convertImageToWebp(file))
                  } catch {
                    toast.error(t("imageProcessingError"))
                  }
                }}
                title={t("imageDropTitle")}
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
                {t("back")}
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
