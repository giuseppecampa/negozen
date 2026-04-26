"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect, useTransition } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { LoaderOverlay } from "@/components/ui/loader-overlay"
import { Text } from "@/components/ui/text"
import { deleteItem, deleteItemImage, updateItem } from "@/features/items/actions"
import { itemAdapter, UpdateItemOutput, updateItemSchema } from "@/features/items/schema"
import { Item, TenantMemberRole } from "@/generated/prisma/browser"
import { useTenantRouter } from "@/i18n/tenant-navigation"
import { dialog } from "@/services/dialog.service"
import { checkActionResult } from "@/utils/action.client.utils"

import { ItemCard } from "./item-card"
import { ItemForm } from "./item-form"
import { ItemPreviewDialog } from "./item-preview-dialog"

type ItemUpdateViewProps = {
  brands: string[]
  categories: string[]
  item: Item
}

function ItemUpdateView({ brands, categories, item }: ItemUpdateViewProps) {
  const router = useTenantRouter()
  const [isPending, startTransition] = useTransition()

  const form = useForm({
    defaultValues: itemAdapter.toForm(item),
    resolver: zodResolver(updateItemSchema),
  })

  useEffect(form.reset, [])

  async function handleUpdate(values: UpdateItemOutput) {
    toast.promise(
      updateItem(values).catch(() => {}),
      {
        error: (error) => error.message,
        loading: "Aggiornamento in corso...",
        success: (result) => {
          checkActionResult(result)
          startTransition(router.refresh)
          return "Articolo aggiornato"
        },
      }
    )
  }

  async function handleDeleteItem() {
    if (
      await dialog.confirm({
        description: "Confermi di voler eliminare questo articolo?",
        title: "Eliminazione articolo",
      })
    ) {
      toast.promise(
        deleteItem({ id: item.id }).catch(() => {}),
        {
          error: (error) => error.message,
          loading: "Eliminazione in corso...",
          success: (result) => {
            checkActionResult(result)
            return "Articolo eliminato"
          },
        }
      )
    }
  }

  async function handleDeleteItemImage() {
    if (
      await dialog.confirm({
        description: "Confermi di voler rimuovere l’immagine di questo articolo?",
        title: "Rimozione immagine articolo",
      })
    ) {
      toast.promise(
        deleteItemImage({ id: item.id }).catch(() => {}),
        {
          error: (error) => error.message,
          loading: "Rimozione in corso...",
          success: (result) => {
            checkActionResult(result)
            return result?.success
          },
        }
      )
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
          mode="update"
          onSubmit={handleUpdate as never}
        />
        <div className="bg-card hidden h-fit w-full max-w-70 flex-col rounded-2xl border p-1 lg:flex">
          <Text align="center" className="px-3 py-1.5 font-semibold" variant="helper">
            {"ANTEPRIMA"}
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
          <CardTitle>{"Attenzione"}</CardTitle>
          <CardDescription>
            {
              "L’eliminazione di un articolo e la rimozione dell’immagine sono azioni irreversibili."
            }
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 sm:flex-row">
          <Button onClick={handleDeleteItem} variant="destructive">
            {"Elimina articolo"}
          </Button>
          <Button
            disabled={!item.imagePublicId}
            onClick={handleDeleteItemImage}
            variant="destructive"
          >
            {"Rimuovi immagine"}
          </Button>
        </CardContent>
      </Card>
      <LoaderOverlay isVisible={isPending} />
    </div>
  )
}

export { ItemUpdateView }
