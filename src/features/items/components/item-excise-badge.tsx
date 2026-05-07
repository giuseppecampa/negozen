import { Info } from "lucide-react"
import { useTranslations } from "next-intl"

import { Badge } from "@/components/ui/badge"
import { formatAmount } from "@/utils/format.utils"
import { cn } from "@/utils/tailwind.utils"

type ItemExciseBadgeProps = {
  className?: string
  excise: null | number
}

function ItemExciseBadge({ className, excise }: ItemExciseBadgeProps) {
  const t = useTranslations("features.items.ItemExciseBadge")

  if (excise && excise > 0) {
    return (
      <Badge
        className={cn("gap-2 rounded-md p-1 whitespace-normal sm:p-2", className)}
        variant="warning"
      >
        <Info className="shrink-0" />
        {t("label", { amount: `${formatAmount(excise, 2)}€` })}
      </Badge>
    )
  }

  return null
}

export { ItemExciseBadge }
