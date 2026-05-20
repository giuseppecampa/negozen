"use client"

import { Sparkles } from "lucide-react"
import { useTranslations } from "next-intl"
import { useRef } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { ItemAiSuggestion, suggestItemFields } from "@/features/items/actions.ai"
import { overlay } from "@/services/overlay.service"
import { resizeImage, resizeImageToWebp } from "@/utils/input.utils"

function ItemAiSuggestButton({
  onSuggestion,
}: {
  onSuggestion: (suggestion: ItemAiSuggestion, image: File) => void
}) {
  const t = useTranslations("features.items.ItemAiSuggestButton")
  const inputRef = useRef<HTMLInputElement>(null)

  function handleClick() {
    inputRef.current?.click()
  }

  async function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return

    const resized = await resizeImage(file, 768)
    const formData = new FormData()
    formData.append("image", resized)

    overlay.run(() => {
      toast.promise(suggestItemFields(formData), {
        error: (error: Error) => error.message,
        loading: t("loading"),
        success: async (result) => {
          if (result.error || !result.suggestion) {
            throw new Error(result.error || t("loading"))
          }
          const image = await resizeImageToWebp(file)
          onSuggestion(result.suggestion, image)
          return t("ready")
        },
      })
    })
  }

  return (
    <>
      <input
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleChange}
        ref={inputRef}
        type="file"
      />
      <Button onClick={handleClick} type="button">
        <Sparkles />
        {t("trigger")}
      </Button>
    </>
  )
}

export { ItemAiSuggestButton }
