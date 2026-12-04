import { getTranslations } from "next-intl/server"
import z from "zod"

import { PageShell } from "@/components/ui/page-shell"
import { Text } from "@/components/ui/text"
import { TenantAttributesCard } from "@/features/tenants/components/tenant-attributes-card"
import { TenantPriceDisplayCard } from "@/features/tenants/components/tenant-price-display-card"
import { TenantUpdateView } from "@/features/tenants/components/tenant-update-view"
import { queryPlatformOwnerTenant } from "@/features/tenants/queries"
import { PageProps } from "@/lib/types"

const ParamsSchema = z.object({ id: z.string().default("") })

export default async function ({ params }: PageProps) {
  const { id } = ParamsSchema.parse(await params)
  const tenant = await queryPlatformOwnerTenant(id)

  if (tenant) {
    return (
      <div className="flex flex-col gap-4 p-4 pt-2">
        <TenantUpdateView key={`${tenant.id}-${tenant.updatedAt}`} tenant={tenant} />
        <TenantAttributesCard enabledAttributes={tenant.enabledAttributes} tenantId={tenant.id} />
        <TenantPriceDisplayCard priceDisplay={tenant.priceDisplay} tenantId={tenant.id} />
      </div>
    )
  }

  const t = await getTranslations("pages.OwnerTenant")
  return (
    <PageShell centered offset="header-footer">
      <Text align="center" tone="muted" variant="lead">
        {t("notFound")}
      </Text>
    </PageShell>
  )
}
