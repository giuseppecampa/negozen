const LOCALE = "it-IT"

export function normalizeName(value: string) {
  return value.trim().replace(/\s+/g, " ")
}

export function normalizeTitleCase(value: string) {
  const cleaned = normalizeName(value).toLocaleLowerCase(LOCALE)
  if (cleaned) {
    return cleaned
      .split(" ")
      .map((word) => (word ? word[0].toLocaleUpperCase(LOCALE) + word.slice(1) : word))
      .join(" ")
  }
  return cleaned
}
