"use client"

import { Copy, ExternalLink, RefreshCw, Settings } from "lucide-react"
import { useTranslations } from "next-intl"
import { toast } from "sonner"

import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { ROUTES } from "@/constants/routes.constants"
import { createTenantInvite } from "@/features/tenants/actions"
import { Tenant } from "@/generated/prisma/browser"
import { Link } from "@/i18n/navigation"
import { overlay } from "@/services/overlay.service"
import { cn } from "@/utils/tailwind.utils"

import { TenantActiveToggle } from "./tenant-active-toggle"

type TenantCardProps = {
  className?: string
  tenant: Omit<Tenant, "createdAt" | "updatedAt">
}

function TenantCard(props: TenantCardProps) {
  const { className, tenant } = props
  const t = useTranslations("features.tenants.TenantCard")
  const tActions = useTranslations("actions.tenants")

  async function handleInvite() {
    overlay.run(() => {
      toast.promise(
        createTenantInvite(tenant.id).catch(() => {}),
        {
          error: tActions("inviteCreateError"),
          loading: tActions("inviteCreateLoading"),
          success: async (invite) => {
            if (invite?.inviteUrl) {
              const fullUrl = `${window.location.origin}${invite.inviteUrl}`
              await navigator.clipboard.writeText(fullUrl)
              return tActions("inviteCreated")
            }
            return tActions("inviteCreateError")
          },
        }
      )
    })
  }

  return (
    <Card className={cn("w-full py-3", className)}>
      <CardHeader className="gap-0 px-3">
        <div className="flex items-center justify-between gap-2">
          <CardTitle>{tenant.name}</CardTitle>
          <TenantActiveToggle isActive={!!tenant.isActive} tenantId={tenant.id} />
        </div>
        <CardDescription className="font-mono text-sm">{tenant.id}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center justify-end gap-3 px-3">
        <Button className="mr-auto gap-2" onClick={handleInvite} size="sm">
          <Copy />
          {t("inviteAdmin")}
        </Button>
        <Link
          className={cn(buttonVariants({ size: "sm", variant: "outline" }), "gap-2 rounded-full")}
          href={ROUTES.OWNER_TENANT_CACHE(tenant.id)}
        >
          {t("cache")}
          <RefreshCw />
        </Link>
        <Link
          className={cn(buttonVariants({ size: "sm", variant: "outline" }), "gap-2 rounded-full")}
          href={ROUTES.OWNER_TENANT(tenant.id)}
        >
          {t("settings")}
          <Settings />
        </Link>
        <Link
          className={cn(buttonVariants({ size: "sm", variant: "outline" }), "gap-2 rounded-full")}
          href={`${ROUTES.ADMIN_ITEMS(tenant.slug)}&welcome=1`}
          rel="noopener noreferrer"
          target="_blank"
        >
          {t("admin")}
          <ExternalLink />
        </Link>
      </CardContent>
    </Card>
  )
}

function TenantCardSkeleton() {
  return (
    <Card className="w-full py-3">
      <CardHeader className="gap-1 px-3">
        <div className="flex items-center justify-between gap-2">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="size-9 rounded-md" />
        </div>
        <Skeleton className="h-4 w-56" />
      </CardHeader>
      <CardContent className="flex flex-wrap items-center justify-end gap-3 px-3">
        <Skeleton className="mr-auto h-8 w-28 rounded-md" />
        <Skeleton className="h-8 w-20 rounded-full" />
        <Skeleton className="h-8 w-28 rounded-full" />
        <Skeleton className="h-8 w-20 rounded-full" />
      </CardContent>
    </Card>
  )
}

function TenantsSkeleton() {
  return (
    <>
      {Array.from({ length: 6 }).map((_, index) => (
        <TenantCardSkeleton key={index} />
      ))}
    </>
  )
}

export { TenantCard, TenantCardSkeleton, TenantsSkeleton }
