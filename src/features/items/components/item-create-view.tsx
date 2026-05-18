"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useTranslations } from "next-intl"
import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { Text } from "@/components/ui/text"
import { createItem } from "@/features/items/actions"
import { CreateItemOutput, createItemSchema, itemAdapter } from "@/features/items/schema"
import { TenantMemberRole } from "@/generated/prisma/browser"
import { overlay } from "@/services/overlay.service"
import { checkActionResult } from "@/utils/action.client.utils"

import { ITEM_CARD_IMAGE_SIZES, ItemCard } from "./item-card"
import { ItemForm } from "./item-form"
import { ItemPreviewDialog } from "./item-preview-dialog"

type ItemCreateViewProps = {
  brands: string[]
  categories: string[]
  isPlatformOwner: boolean
}

function ItemCreateView({ brands, categories, isPlatformOwner }: ItemCreateViewProps) {
  const t = useTranslations("features.items.ItemCreateView")
  const tActions = useTranslations("actions.items")

  const form = useForm({
    defaultValues: {
      available: true,
      brand: "",
      category: "",
      description: "",
      discount: "0",
      excise: "0",
      image: undefined,
      name: "",
      packagingSize: "1",
      price: "",
      vat: "0",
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

  return (
    <div className="flex flex-col justify-center gap-4 p-2 md:flex-row">
      <ItemPreviewDialog
        item={{ ...itemAdapter.toData(form.watch()), id: "", imageUrl: "" }}
        uploadedImage={form.watch("image")}
      />
      <ItemForm
        brands={brands}
        categories={categories}
        form={form as never}
        isPlatformOwner={isPlatformOwner}
        mode="create"
        onSubmit={handleCreate as never}
      />
      <div className="bg-card hidden h-fit w-full max-w-70 flex-col rounded-2xl border p-1 lg:flex">
        <Text align="center" className="px-3 py-1.5 font-semibold" variant="helper">
          {t("preview")}
        </Text>
        <ItemCard
          item={{ ...itemAdapter.toData(form.watch()), id: "", imageUrl: "" }}
          role={TenantMemberRole.ADMIN}
          sizes={ITEM_CARD_IMAGE_SIZES.PREVIEW_SIDEBAR}
          uploadedImage={form.watch("image")}
        />
      </div>
    </div>
  )
}

export { ItemCreateView }
