"use client"

import { Sparkles } from "lucide-react"
import { useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"
import { Text } from "@/components/ui/text"
import { cn } from "@/utils/tailwind.utils"

type ItemAiSuggestionChipProps = {
  className?: string
  onAccept: () => void
  onDismiss: () => void
  value: string
}

function ItemAiSuggestionChip({
  className,
  onAccept,
  onDismiss,
  value,
}: ItemAiSuggestionChipProps) {
  const t = useTranslations("features.items.ItemAiSuggestionChip")
  return (
    <div
      className={cn(
        "from-highlighted/15 via-highlighted/10 to-highlighted/5 ring-highlighted/30 flex flex-col gap-2 rounded-xl bg-linear-to-br p-3 ring-1",
        className
      )}
    >
      <div className="flex items-center gap-1.5">
        <Sparkles className="text-highlighted size-3.5 shrink-0" />
        <Text as="span" className="text-highlighted font-medium uppercase" variant="info">
          {t("label")}
        </Text>
      </div>
      <Text as="span" className="text-foreground whitespace-break-spaces" variant="helper">
        {value}
      </Text>
      <div className="flex justify-end gap-3">
        <Button
          className="text-muted-foreground p-0!"
          onClick={onDismiss}
          size="sm"
          type="button"
          variant="ghost"
        >
          {t("dismiss")}
        </Button>
        <Button
          className="p-0!"
          onClick={onAccept}
          size="sm"
          type="button"
          variant="linkHighlighted"
        >
          {t("accept")}
        </Button>
      </div>
    </div>
  )
}

export { ItemAiSuggestionChip }
