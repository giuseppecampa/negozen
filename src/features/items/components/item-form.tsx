"use client"

import { ArrowLeft } from "lucide-react"
import { useTranslations } from "next-intl"
import { useEffect, useState } from "react"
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
import { ItemAiSuggestion } from "@/features/items/actions.ai"
import { ITEM_QUANTITY_UNIT_CONFIG } from "@/features/items/constants"
import {
  CreateItemInput,
  CreateItemOutput,
  UpdateItemInput,
  UpdateItemOutput,
} from "@/features/items/schema"
import { getItemPriceUnit, isItemAttributeEnabled } from "@/features/items/utils"
import { ItemQuantityUnit } from "@/generated/prisma/browser"
import useIsFormDirty from "@/hooks/use-is-form-dirty"
import { TenantBackLink } from "@/i18n/tenant-navigation"
import { useTenantProvider } from "@/providers/tenant.provider"
import { getImageSize, resizeImageToWebp } from "@/utils/input.utils"

import { ItemAiSuggestButton } from "./item-ai-suggest-button"
import { ItemAiSuggestionChip } from "./item-ai-suggestion-chip"

const AI_FIELDS = ["name", "category", "brand", "description"] as const
type AiField = (typeof AI_FIELDS)[number]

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
  const { enabledAttributes } = useTenantProvider()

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
  const [aiSuggestionFields, setAiSuggestionFields] = useState<Partial<Record<AiField, string>>>({})
  const quantityUnit = currentValues.quantityUnit ?? ItemQuantityUnit.PIECE

  useEffect(() => {
    if (isSubmitted) form.trigger(["minOrderWeight", "maxOrderWeight"])
  }, [currentValues.minOrderWeight, currentValues.maxOrderWeight, isSubmitted, form])

  function handleAiSuggestion(suggestion: ItemAiSuggestion, image: File) {
    setAiSuggestionFields(
      AI_FIELDS.reduce<Partial<Record<AiField, string>>>((acc, key) => {
        const value = suggestion[key]?.trim()
        if (value) acc[key] = value
        return acc
      }, {})
    )
    form.setValue("image", image, { shouldDirty: true, shouldValidate: true })
  }

  function acceptAiSuggestionField(key: AiField) {
    const value = aiSuggestionFields[key]
    if (value) form.setValue(key, value, { shouldDirty: true, shouldValidate: true })
    dismissAiSuggestionField(key)
  }

  function dismissAiSuggestionField(key: AiField) {
    setAiSuggestionFields((prev) => {
      const { [key]: _removed, ...rest } = prev
      return rest
    })
  }

  function chipFor(key: AiField) {
    const suggested = aiSuggestionFields[key]
    if (!suggested) return null
    const current = (currentValues[key] ?? "").toString().trim()
    if (current === suggested) return null
    return (
      <ItemAiSuggestionChip
        className="mb-8"
        onAccept={() => acceptAiSuggestionField(key)}
        onDismiss={() => dismissAiSuggestionField(key)}
        value={suggested}
      />
    )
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
                <ItemAiSuggestButton onSuggestion={handleAiSuggestion} />
              </CardAction>
            )}
          </CardHeader>
          <CardContent>
            <FieldGroup className="grid grid-cols-1 gap-x-6 gap-y-2 md:grid-cols-30">
              <div className="col-span-full flex flex-col gap-1 md:col-span-10">
                <FormInputText
                  autoFocus
                  control={form.control}
                  label={t("name")}
                  name="name"
                  required
                />
                {chipFor("name")}
              </div>
              <div className="col-span-full flex flex-col gap-1 md:col-span-10">
                <FormInputAutocomplete
                  control={form.control}
                  isRequired
                  label={t("category")}
                  name="category"
                  suggestions={categories.map((category) => ({
                    label: category,
                    value: category,
                  }))}
                />
                {chipFor("category")}
              </div>
              <div className="col-span-full flex flex-col gap-1 md:col-span-10">
                <FormInputAutocomplete
                  control={form.control}
                  isRequired
                  label={t("brand")}
                  name="brand"
                  suggestions={brands.map((brand) => ({ label: brand, value: brand }))}
                />
                {chipFor("brand")}
              </div>
              <FormInputAutocomplete
                className="md:col-span-10 xl:col-span-6"
                control={form.control}
                isClearable={false}
                isRequired
                label={t("quantityUnit")}
                name="quantityUnit"
                readOnly
                suggestions={[
                  { label: t("quantityUnitPIECE"), value: ItemQuantityUnit.PIECE },
                  { label: t("quantityUnitKG"), value: ItemQuantityUnit.KG },
                ]}
              />
              <FormInputText
                addons={[{ align: "inline-start", children: <InputGroupText>€</InputGroupText> }]}
                className="md:col-span-10 xl:col-span-6"
                control={form.control}
                label={t(
                  `pricePer${getItemPriceUnit({
                    quantityUnit,
                    weightPerPiece: Number(currentValues.weightPerPiece) || null,
                  })}`
                )}
                name="price"
                type="number"
              />
              {currentValues.quantityUnit === ItemQuantityUnit.PIECE &&
                isItemAttributeEnabled(enabledAttributes, "weightPerPiece") && (
                  <FormInputText
                    addons={[
                      { align: "inline-end", children: <InputGroupText>kg/pz</InputGroupText> },
                    ]}
                    className="md:col-span-10 xl:col-span-6"
                    control={form.control}
                    label={t("weightPerPiece")}
                    name="weightPerPiece"
                    type="number"
                  />
                )}
              {isItemAttributeEnabled(enabledAttributes, "excise") && (
                <FormInputText
                  addons={[{ align: "inline-start", children: <InputGroupText>€</InputGroupText> }]}
                  className="md:col-span-10 xl:col-span-6"
                  control={form.control}
                  label={t("excise")}
                  name="excise"
                  type="number"
                />
              )}
              <FormInputText
                addons={[{ align: "inline-end", children: <InputGroupText>%</InputGroupText> }]}
                className="md:col-span-10 xl:col-span-6"
                control={form.control}
                label={t("discount")}
                name="discount"
                type="number"
              />
              {isItemAttributeEnabled(enabledAttributes, "vat") && (
                <FormInputText
                  addons={[{ align: "inline-end", children: <InputGroupText>%</InputGroupText> }]}
                  className="md:col-span-10 xl:col-span-6"
                  control={form.control}
                  label={t("vat")}
                  name="vat"
                  type="number"
                />
              )}
              {ITEM_QUANTITY_UNIT_CONFIG[quantityUnit].inputMode === "decimal" ? (
                <>
                  {isItemAttributeEnabled(enabledAttributes, "minOrderWeight") && (
                    <FormInputText
                      addons={[
                        { align: "inline-end", children: <InputGroupText>kg</InputGroupText> },
                      ]}
                      className="md:col-span-10 xl:col-span-6"
                      control={form.control}
                      label={t("minOrderWeight")}
                      name="minOrderWeight"
                      type="number"
                    />
                  )}
                  {isItemAttributeEnabled(enabledAttributes, "maxOrderWeight") && (
                    <FormInputText
                      addons={[
                        { align: "inline-end", children: <InputGroupText>kg</InputGroupText> },
                      ]}
                      className="md:col-span-10 xl:col-span-6"
                      control={form.control}
                      label={t("maxOrderWeight")}
                      name="maxOrderWeight"
                      type="number"
                    />
                  )}
                </>
              ) : (
                isItemAttributeEnabled(enabledAttributes, "packagingSize") && (
                  <FormInputText
                    className="md:col-span-10 xl:col-span-6"
                    control={form.control}
                    label={t("packagingSize")}
                    name="packagingSize"
                    type="number"
                  />
                )
              )}
              <div className="col-span-full flex flex-col gap-1">
                <FormInputTextarea
                  control={form.control}
                  label={t("description")}
                  name="description"
                />
                {chipFor("description")}
              </div>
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
                    form.setValue("image", await resizeImageToWebp(file))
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
