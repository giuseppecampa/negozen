export function formatAmount(amount: number | null, fractionDigits: number) {
  return (
    amount?.toLocaleString("it-IT", {
      maximumFractionDigits: Math.min(fractionDigits, 2),
      minimumFractionDigits: Math.min(fractionDigits, 2),
    }) || ""
  )
}

export function formatCurrency(amount: number | null) {
  return amount ? `${formatAmount(amount, 2)}€` : ""
}

export function formatChartAxisCurrency(amount: number) {
  const abs = Math.abs(amount)
  if (abs >= 1_000_000) {
    return `${formatAmount(amount / 1_000_000, 1)}M€`
  }
  if (abs >= 1_000) {
    return `${formatAmount(amount / 1_000, abs >= 10_000 ? 0 : 1)}k€`
  }
  return `${formatAmount(amount, 0)}€`
}
