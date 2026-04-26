import "server-only"
import { headers } from "next/headers"
import { cache } from "react"

import { routing } from "@/i18n/routing"

export function extractTenantSlug(pathname: string) {
  const segments = pathname.split("/").filter(Boolean)
  let idx = 0
  if ((routing.locales as readonly string[]).includes(segments[idx] ?? "")) {
    idx++
  }
  // TODO: remove this for after project migration (negozen.it/[locale]/[slug])
  for (const seg of ["negozen"]) {
    if (segments[idx] !== seg) return ""
    idx++
  }
  return segments[idx] ?? ""
}

export const getTenantSlug = cache(async function () {
  return (await headers()).get("x-tenant-slug") ?? ""
})

export const getUserAgent = cache(async function () {
  return (await headers()).get("user-agent") || ""
})

export const isMobile = cache(async function () {
  const userAgent = await getUserAgent()
  return /Android|iPhone|iPad|iPod|Mobile/i.test(userAgent)
})

export const isChromeMobile = cache(async function () {
  const userAgent = await getUserAgent()
  return (
    (await isMobile()) &&
    /chrome|CriOS/i.test(userAgent) &&
    !/Edg|OPR|Brave|SamsungBrowser/.test(userAgent)
  )
})

export const isWindows = cache(async function () {
  const userAgent = await getUserAgent()
  return /Win/i.test(userAgent)
})
