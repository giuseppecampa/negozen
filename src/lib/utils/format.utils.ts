export function formatAmount(amount: number | null, fractionDigits: number) {
  return (
    amount?.toLocaleString("it-IT", {
      maximumFractionDigits: Math.min(fractionDigits, 2),
      minimumFractionDigits: Math.min(fractionDigits, 2),
    }) || ""
  )
}
