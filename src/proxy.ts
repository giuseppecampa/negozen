import createIntlMiddleware from "next-intl/middleware"
import { NextRequest } from "next/server"

import { routing } from "@/i18n/routing"
import { extractTenantSlug } from "@/utils/ssr.utils"

const handleI18nRouting = createIntlMiddleware(routing)

export function proxy(request: NextRequest) {
  const slug = extractTenantSlug(request.nextUrl.pathname)
  if (slug) {
    const headers = new Headers(request.headers)
    headers.set("x-tenant-slug", slug)
    return handleI18nRouting(new NextRequest(request.url, { headers, method: request.method }))
  }
  return handleI18nRouting(request)
}

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
}
