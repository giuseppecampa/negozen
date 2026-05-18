"use client"

import { Sparkles } from "lucide-react"
import { useTranslations } from "next-intl"
import { useRef } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { suggestItemFields } from "@/features/items/actions.ai"
import { overlay } from "@/services/overlay.service"
import { resizeImage, resizeImageToWebp } from "@/utils/input.utils"

export type ItemAiSuggestion = {
  brand?: string
  category?: string
  description?: string
  image: File
  name?: string
}

async function dataUrlToFile(dataUrl: string) {
  const match = dataUrl.match(/^data:(image\/(jpeg|png|webp));base64,(.+)$/)
  if (!match) return undefined
  const [, mime, ext, base64] = match
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return new File([bytes], `ai-image.${ext === "jpeg" ? "jpg" : ext}`, { type: mime })
}

function ItemAiSuggestButton({
  onSuggestion,
}: {
  onSuggestion: (suggestion: ItemAiSuggestion) => void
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
          const { imageDataUrl, ...fields } = result.suggestion
          const aiImage = imageDataUrl ? await dataUrlToFile(imageDataUrl) : undefined
          const image = await resizeImageToWebp(aiImage ?? file)
          onSuggestion({ ...fields, image })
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
