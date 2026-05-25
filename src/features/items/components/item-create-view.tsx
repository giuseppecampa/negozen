"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useTranslations } from "next-intl"
import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { useMediaQuery } from "usehooks-ts"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Text } from "@/components/ui/text"
import { createItem } from "@/features/items/actions"
import { ITEM_ATTRIBUTE_DEFAULT_VALUES, ITEM_ATTRIBUTE_KEYS } from "@/features/items/constants"
import { CreateItemOutput, createItemSchema, itemAdapter } from "@/features/items/schema"
import { ItemQuantityUnit, TenantMemberRole } from "@/generated/prisma/browser"
import { overlay } from "@/services/overlay.service"
import { checkActionResult } from "@/utils/action.client.utils"

import { ITEM_CARD_IMAGE_SIZES, ItemCard } from "./item-card"
import { ItemForm } from "./item-form"

type ItemCreateViewProps = {
  brands: string[]
  categories: string[]
  isPlatformOwner: boolean
}

function ItemCreateView({ brands, categories, isPlatformOwner }: ItemCreateViewProps) {
  const t = useTranslations("features.items.ItemCreateView")
  const tActions = useTranslations("actions.items")
  const isLg = useMediaQuery("(min-width: 1024px)", { initializeWithValue: false })

  const form = useForm({
    defaultValues: {
      available: true,
      brand: "",
      category: "",
      description: "",
      discount: "",
      image: undefined,
      name: "",
      price: "",
      quantityUnit: ItemQuantityUnit.PIECE,
      weightPerPiece: "",
      ...Object.fromEntries(
        ITEM_ATTRIBUTE_KEYS.map((key) => [
          key,
          ITEM_ATTRIBUTE_DEFAULT_VALUES[key]?.toString() ?? "",
        ])
      ),
    },
    resolver: zodResolver(createItemSchema),
  })

  useEffect(form.reset, [])

  async function handleCreate(values: CreateItemOutput) {
    overlay.run(() => {
      toast.promise(
        createItem(values).catch(() => {}),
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

  const itemForm = (
    <ItemForm
      brands={brands}
      categories={categories}
      form={form as never}
      isPlatformOwner={isPlatformOwner}
      mode="create"
      onSubmit={handleCreate as never}
    />
  )

  const previewItem = { ...itemAdapter.toData(form.watch()), id: "", imageUrl: "" }
  const uploadedImage = form.watch("image")

  if (isLg) {
    return (
      <div className="flex flex-row justify-center gap-4 p-2">
        {itemForm}
        <div className="bg-card flex h-fit w-full max-w-70 flex-col rounded-2xl border p-1">
          <Text align="center" className="px-3 py-1.5 font-semibold" variant="helper">
            {t("preview")}
          </Text>
          <ItemCard
            item={previewItem}
            role={TenantMemberRole.ADMIN}
            sizes={ITEM_CARD_IMAGE_SIZES.PREVIEW_SIDEBAR}
            uploadedImage={uploadedImage}
          />
        </div>
      </div>
    )
  }

  return (
    <Tabs
      className="min-h-[calc(100dvh-var(--header-height)-var(--footer-height))] p-2"
      defaultValue="edit"
    >
      <TabsList className="w-full">
        <TabsTrigger value="edit">{t("edit")}</TabsTrigger>
        <TabsTrigger value="preview">{t("preview")}</TabsTrigger>
      </TabsList>
      <TabsContent value="edit">{itemForm}</TabsContent>
      <TabsContent className="flex items-center justify-center" value="preview">
        <div className="bg-card w-full max-w-70 rounded-2xl border p-1">
          <ItemCard
            item={previewItem}
            role={TenantMemberRole.ADMIN}
            sizes={ITEM_CARD_IMAGE_SIZES.PREVIEW_SIDEBAR}
            uploadedImage={uploadedImage}
          />
        </div>
      </TabsContent>
    </Tabs>
  )
}

export { ItemCreateView }
