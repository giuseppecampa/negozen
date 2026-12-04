"use client"

import { useTranslations } from "next-intl"

import { Text } from "@/components/ui/text"
import { LineBreakdownInput } from "@/features/items/types"
import { computeLineBreakdown, formatItemQuantity } from "@/features/items/utils"
import { formatAmount, formatCurrency } from "@/utils/format.utils"
import { cn } from "@/utils/tailwind.utils"

type ItemPriceBreakdownProps = {
  emphasis?: boolean
  label: string
  sign: "" | "+" | "×" | "=" | "−"
  tone?: "muted"
  value: string
}

function ItemPriceBreakdownRow({ emphasis, label, sign, tone, value }: ItemPriceBreakdownProps) {
  return (
    <>
      <Text
        align="right"
        as="span"
        className={cn("pr-2 leading-tight", { "mt-1.5 font-medium": emphasis })}
        tone={tone}
        variant={emphasis ? "body" : "helper"}
      >
        {label}
      </Text>
      <Text
        as="span"
        className={cn(
          "pl-2 leading-tight",
          emphasis ? "mt-1.5 font-medium" : "border-border border-l"
        )}
        tone={emphasis ? undefined : tone}
        variant={emphasis ? "body" : "helper"}
      >
        {sign && <span className="mr-1">{sign}</span>}
        {value}
      </Text>
    </>
  )
}

function ItemPriceBreakdown({ className, ...input }: { className?: string } & LineBreakdownInput) {
  const t = useTranslations("features.items.ItemPriceBreakdown")
  const b = computeLineBreakdown(input)

  if (!b.price || !b.quantity) return null

  const showPackaging = b.packagingSize > 1
  const showDiscount = b.hasDiscount
  const showExcise = b.hasExcise
  const showEffectiveStep = showDiscount || showExcise || showPackaging
  const showVat = b.hasVat

  return (
    <dl
      className={cn(
        "ml-auto grid size-fit grid-cols-[auto_auto] items-baseline text-right tabular-nums",
        className
      )}
    >
      {b.hasPieceWeight ? (
        <>
          <ItemPriceBreakdownRow
            label={t("pricePerKG")}
            sign=""
            tone="muted"
            value={formatCurrency(b.unitPrice)}
          />
          <ItemPriceBreakdownRow
            label={t("weightPerPiece", { weight: formatAmount(b.weightPerPiece, 2) })}
            sign="×"
            tone="muted"
            value={formatCurrency(b.price)}
          />
        </>
      ) : (
        <ItemPriceBreakdownRow
          label={t(`pricePer${b.quantityUnit}`)}
          sign=""
          tone="muted"
          value={formatCurrency(b.price)}
        />
      )}
      {showPackaging && (
        <ItemPriceBreakdownRow
          label={t("packaging", { quantityUnit: b.quantityUnit, size: b.packagingSize })}
          sign="×"
          tone="muted"
          value={formatCurrency(b.packageBasePrice)}
        />
      )}
      {showDiscount && (
        <ItemPriceBreakdownRow
          label={t("discount", { percent: formatAmount(b.discount ?? 0, 0) })}
          sign="−"
          tone="muted"
          value={formatCurrency(b.packageBasePrice - b.packageEffectivePrice)}
        />
      )}
      {showExcise && (
        <ItemPriceBreakdownRow
          label={t("excise")}
          sign="+"
          tone="muted"
          value={formatCurrency(b.packageExciseAmount)}
        />
      )}
      {showEffectiveStep && (
        <ItemPriceBreakdownRow
          label={t("preTaxUnit")}
          sign="="
          value={formatCurrency(b.packagePreTaxPrice)}
        />
      )}
      <ItemPriceBreakdownRow
        label={t("quantity", { quantity: formatItemQuantity(b.quantity, b.quantityUnit) })}
        sign="="
        tone="muted"
        value={formatCurrency(b.preTaxLine)}
      />
      {showVat && (
        <ItemPriceBreakdownRow
          label={t("vat", { percent: formatAmount(b.vat ?? 0, 0) })}
          sign="+"
          tone="muted"
          value={formatCurrency(b.vatAmount)}
        />
      )}
      <ItemPriceBreakdownRow
        emphasis
        label={t("total")}
        sign=""
        value={formatCurrency(b.finalPrice)}
      />
    </dl>
  )
}

export { ItemPriceBreakdown }
