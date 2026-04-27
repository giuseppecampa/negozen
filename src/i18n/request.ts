import { Formats, hasLocale } from "next-intl"
import { getRequestConfig } from "next-intl/server"

import { routing } from "./routing"

const formats = {
  dateTime: {
    long: { day: "2-digit", hour: "2-digit", minute: "2-digit", month: "long", year: "numeric" },
    short: { day: "2-digit", month: "2-digit", year: "numeric" },
  },
} as const satisfies Formats

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale
  return {
    formats,
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  }
})
