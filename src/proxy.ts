import createIntlMiddleware from "next-intl/middleware"
import { NextRequest, NextResponse } from "next/server"

import { routing } from "@/i18n/routing"
import { extractTenantSlug } from "@/utils/ssr.utils"

const handleI18nRouting = createIntlMiddleware(routing)

export function proxy(request: NextRequest) {
  const headers = new Headers(request.headers)
  headers.delete("x-tenant-slug")

  const slug = extractTenantSlug(request.nextUrl.pathname)
  if (slug) {
    headers.set("x-tenant-slug", slug)
  }

  if (request.nextUrl.pathname.startsWith("/api")) {
    return NextResponse.next({ request: { headers } })
  }

  return handleI18nRouting(new NextRequest(request.url, { headers, method: request.method }))
}

export const config = {
  matcher: "/((?!trpc|_next|_vercel|.*\\..*).*)",
}
