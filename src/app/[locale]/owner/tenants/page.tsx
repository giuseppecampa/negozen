import { CirclePlus } from "lucide-react"
import { getTranslations } from "next-intl/server"
import { Suspense } from "react"

import { buttonVariants } from "@/components/ui/button"
import { ROUTES } from "@/constants/routes.constants"
import { CleanupSessionsButton } from "@/features/access/components/cleanup-sessions-button"
import { TenantCard, TenantsSkeleton } from "@/features/tenants/components/tenant-card"
import { queryPlatformOwnerTenants } from "@/features/tenants/queries"
import { Link } from "@/i18n/navigation"
import { cn } from "@/utils/tailwind.utils"

async function Tenants() {
  const [t, tenants] = await Promise.all([
    getTranslations("pages.OwnerTenants"),
    queryPlatformOwnerTenants(),
  ])
  return (
    <>
      <Link
        className={cn(
          buttonVariants({ variant: "outline" }),
          "border-foreground! flex h-auto min-h-30 flex-col gap-2 border-dashed sm:h-auto"
        )}
        href={ROUTES.OWNER_TENANTS_CREATE}
      >
        <CirclePlus className="size-8" strokeWidth={1} />
        {t("createTenant")}
      </Link>
      {tenants.map((tenant) => (
        <TenantCard key={tenant.id} tenant={tenant} />
      ))}
    </>
  )
}

export default function () {
  return (
    <div className="flex flex-col gap-3 p-3">
      <div className="flex justify-end">
        <CleanupSessionsButton />
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        <Suspense fallback={<TenantsSkeleton />}>
          <Tenants />
        </Suspense>
      </div>
    </div>
  )
}
