"use client"

import { ComponentProps } from "react"

import { Button } from "@/components/ui/button"
import { Link, usePathname, useRouter } from "@/i18n/navigation"
import { useTenantProvider } from "@/providers/tenant.provider"
import { overlay } from "@/services/overlay.service"

function useTenantBase() {
  const { slug } = useTenantProvider()
  return `/${slug}`
}

function useTenantRouter() {
  const base = useTenantBase()
  const router = useRouter()
  return {
    back: () => overlay.run(() => router.back()),
    forward: () => overlay.run(() => router.forward()),
    prefetch: (path: string) => router.prefetch(`${base}${path}`),
    push: (path: string) => overlay.run(() => router.push(`${base}${path}`)),
    refresh: () => overlay.run(() => router.refresh()),
    replace: (path: string) => overlay.run(() => router.replace(`${base}${path}`)),
  }
}

function useTenantPathname() {
  const base = useTenantBase()
  const pathname = usePathname()
  return pathname.startsWith(base) ? pathname.slice(base.length) || "/" : pathname
}

function TenantLink({ href, onClick, ...props }: ComponentProps<typeof Link>) {
  const base = useTenantBase()
  const router = useRouter()
  const fullHref = `${base}${href}`
  return (
    <Link
      href={fullHref}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented) return
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
        e.preventDefault()
        overlay.run(() => router.push(fullHref))
      }}
      {...props}
    />
  )
}

function TenantBackLink(props: React.ComponentProps<typeof Button>) {
  const router = useTenantRouter()
  return <Button onClick={router.back} type="button" {...props} />
}

export { TenantBackLink, TenantLink, useTenantPathname, useTenantRouter }
