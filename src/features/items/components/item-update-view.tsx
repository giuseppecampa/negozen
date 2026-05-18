"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useTranslations } from "next-intl"
import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Text } from "@/components/ui/text"
import { deleteItem, deleteItemImage, updateItem } from "@/features/items/actions"
import { itemAdapter, UpdateItemOutput, updateItemSchema } from "@/features/items/schema"
import { Item, TenantMemberRole } from "@/generated/prisma/browser"
import { useTenantRouter } from "@/i18n/tenant-navigation"
import { dialog } from "@/services/dialog.service"
import { overlay } from "@/services/overlay.service"
import { checkActionResult } from "@/utils/action.client.utils"

import { ItemCard } from "./item-card"
import { ItemForm } from "./item-form"
import { ItemPreviewDialog } from "./item-preview-dialog"

type ItemUpdateViewProps = {
  brands: string[]
  categories: string[]
  isPlatformOwner: boolean
  item: Item
}

function ItemUpdateView({ brands, categories, isPlatformOwner, item }: ItemUpdateViewProps) {
  const t = useTranslations("features.items.ItemUpdateView")
  const tActions = useTranslations("actions.items")
  const router = useTenantRouter()

  const form = useForm({
    defaultValues: itemAdapter.toForm(item),
    resolver: zodResolver(updateItemSchema),
  })

  useEffect(form.reset, [])

  async function handleUpdate(values: UpdateItemOutput) {
    overlay.run(() => {
      toast.promise(
        updateItem(values).catch(() => {}),
        {
          error: (error) => error.message,
          loading: tActions("updateLoading"),
          success: (result) => {
            checkActionResult(result)
            router.refresh()
            return tActions("updated")
          },
        }
      )
    })
  }

  async function handleDeleteItem() {
    if (
      await dialog.confirm({
        description: t("deleteConfirmDescription"),
        title: t("deleteConfirmTitle"),
      })
    ) {
      overlay.run(() => {
        toast.promise(
          deleteItem({ id: item.id }).catch(() => {}),
          {
            error: (error) => error.message,
            loading: tActions("deleteLoading"),
            success: (result) => {
              checkActionResult(result)
              return tActions("deleted")
            },
          }
        )
      })
    }
  }

  async function handleDeleteItemImage() {
    if (
      await dialog.confirm({
        description: t("removeImageConfirmDescription"),
        title: t("removeImageConfirmTitle"),
      })
    ) {
      overlay.run(() => {
        toast.promise(
          deleteItemImage({ id: item.id }).catch(() => {}),
          {
            error: (error) => error.message,
            loading: tActions("imageRemoveLoading"),
            success: (result) => {
              checkActionResult(result)
              return result?.success
            },
          }
        )
      })
    }
  }

  return (
    <div className="flex flex-col gap-4 p-2">
      <ItemPreviewDialog
        item={{ ...item, ...itemAdapter.toData(form.watch()) }}
        uploadedImage={form.watch("image")}
      />
      <div className="flex flex-col justify-center gap-4 md:flex-row">
        <ItemForm
          brands={brands}
          categories={categories}
          form={form as never}
          isPlatformOwner={isPlatformOwner}
          mode="update"
          onSubmit={handleUpdate as never}
        />
        <div className="bg-card hidden h-fit w-full max-w-70 flex-col rounded-2xl border p-1 lg:flex">
          <Text align="center" className="px-3 py-1.5 font-semibold" variant="helper">
            {t("preview")}
          </Text>
          <ItemCard
            item={{ ...item, ...itemAdapter.toData(form.watch()) }}
            role={TenantMemberRole.ADMIN}
            uploadedImage={form.watch("image")}
          />
        </div>
      </div>
      <Card className="bg-destructive/10 border-destructive/50 dark:border-destructive/25">
        <CardHeader>
          <CardTitle>{t("deleteCardTitle")}</CardTitle>
          <CardDescription>{t("deleteCardDescription")}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 sm:flex-row">
          <Button onClick={handleDeleteItem} variant="destructive">
            {t("deleteItem")}
          </Button>
          <Button
            disabled={!item.imagePublicId}
            onClick={handleDeleteItemImage}
            variant="destructive"
          >
            {t("removeImage")}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

export { ItemUpdateView }
