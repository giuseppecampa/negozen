"use client"

import { Sparkles } from "lucide-react"
import { useTranslations } from "next-intl"
import { useRef } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { AiItemSuggestion, suggestItemFields } from "@/features/items/actions.ai"
import { overlay } from "@/services/overlay.service"
import { convertImageToWebp } from "@/utils/input.utils"

type ItemAiSuggestButtonProps = {
  onSuggestion: (suggestion: AiItemSuggestion) => void
}

function ItemAiSuggestButton({ onSuggestion }: ItemAiSuggestButtonProps) {
  const t = useTranslations("features.items.ItemAiSuggestButton")
  const inputRef = useRef<HTMLInputElement>(null)

  function handleClick() {
    inputRef.current?.click()
  }

  async function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return

    const resized = await convertImageToWebp(file, 768)
    const formData = new FormData()
    formData.append("image", resized)

    overlay.run(() => {
      toast.promise(suggestItemFields(formData), {
        error: (error: Error) => error.message,
        loading: t("loading"),
        success: (result) => {
          if (result.error || !result.suggestion) {
            throw new Error(result.error || t("loading"))
          }
          onSuggestion(result.suggestion)
          return t("success")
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
      <Button onClick={handleClick} type="button" variant="outline">
        <Sparkles />
        {t("trigger")}
      </Button>
    </>
  )
}

export { ItemAiSuggestButton }
