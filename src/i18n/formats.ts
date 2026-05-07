import type { Formats } from "next-intl"

export const formats = {
  dateTime: {
    long: { day: "2-digit", hour: "2-digit", minute: "2-digit", month: "long", year: "numeric" },
    short: { day: "2-digit", month: "2-digit", year: "numeric" },
  },
} as const satisfies Formats
