"use client"

import { RotateCcw } from "lucide-react"
import { useTransition } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { resetCartFromOrder } from "@/features/cart/actions"
import { useCartProvider } from "@/providers/cart.provider"
import { dialog } from "@/services/dialog.service"

function RecreateCartButton({ orderId }: { orderId: string }) {
  const { totalQuantity } = useCartProvider()
  const [isPending, startTransition] = useTransition()

  async function handleClick() {
    if (totalQuantity > 0) {
      const confirmed = await dialog.confirm({
        description:
          "Il carrello attuale verrà sostituito con gli articoli di questo ordine. Vuoi continuare?",
        title: "Svuotare il carrello?",
        titleCancel: "Annulla",
        titleConfirm: "Sostituisci",
      })
      if (!confirmed) return
    }
    startTransition(() => {
      toast.promise(
        resetCartFromOrder(orderId).catch(() => {}),
        {
          error: (error) => error.message,
          loading: "Ricreazione del carrello...",
          success: "Carrello ricreato",
        }
      )
    })
  }

  return (
    <Button disabled={isPending} onClick={handleClick} size="sm">
      <RotateCcw />
      {"Ricrea carrello"}
    </Button>
  )
}

export { RecreateCartButton }
