"use client"

import { ComponentProps } from "react"

import { Button } from "@/components/ui/button"
import { Link, usePathname, useRouter } from "@/i18n/navigation"
import { useTenantProvider } from "@/providers/tenant.provider"

function useTenantBase() {
  const slug = useTenantProvider()
  return `/negozen/${slug}` // TODO: remove "/negozen" for after project migration (negozen.it/[locale]/[tenant])
}

function useTenantRouter() {
  const base = useTenantBase()
  const router = useRouter()
  return {
    back: router.back.bind(router),
    forward: router.forward.bind(router),
    prefetch: (path: string) => router.prefetch(`${base}${path}`),
    push: (path: string) => router.push(`${base}${path}`),
    refresh: router.refresh.bind(router),
    replace: (path: string) => router.replace(`${base}${path}`),
  }
}

function useTenantPathname() {
  const base = useTenantBase()
  const pathname = usePathname()
  return pathname.startsWith(base) ? pathname.slice(base.length) || "/" : pathname
}

function TenantLink({ href, ...props }: ComponentProps<typeof Link>) {
  const base = useTenantBase()
  return <Link href={`${base}${href}`} {...props} />
}

function TenantBackLink(props: React.ComponentProps<typeof Button>) {
  const router = useTenantRouter()
  return <Button onClick={router.back} type="button" {...props} />
}

export { TenantBackLink, TenantLink, useTenantPathname, useTenantRouter }
