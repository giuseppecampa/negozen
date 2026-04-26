import { format, isValid, isWithinInterval, parse } from "date-fns"
import { it } from "react-day-picker/locale"

export function isValidDate(date?: Date): date is Exclude<Date, undefined> {
  return date !== undefined && isValid(date)
}

export function isDateInRange(date?: Date, start?: Date, end?: Date) {
  return (
    isValidDate(date) &&
    isValidDate(start) &&
    isValidDate(end) &&
    isWithinInterval(date, { end, start })
  )
}

export function parseDate(date?: string) {
  try {
    return date ? parse(date, "dd/MM/yyyy", new Date(), { locale: it }) : undefined
  } catch {
    return undefined
  }
}

export function formatDate(date?: Date, formatStr = "dd/MM/yyyy") {
  try {
    return date ? format(date, formatStr, { locale: it }) : ""
  } catch {
    return ""
  }
}

export function getMonths() {
  return Array.from({ length: 12 }, (_, i) => ({
    label: formatDate(new Date(0, i), "MMMM"),
    value: `${i + 1}`,
  }))
}

export function getYears(startDate: Date, endDate: Date) {
  const startYear = startDate.getFullYear()
  const endYear = endDate.getFullYear()
  return Array.from({ length: endYear - startYear + 1 }, (_, i) => {
    const year = startYear + i
    return { label: `${year}`, value: `${year}` }
  })
}
