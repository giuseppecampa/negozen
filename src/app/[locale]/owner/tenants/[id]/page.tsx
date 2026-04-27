import { getTranslations } from "next-intl/server"
import z from "zod"

import { PageShell } from "@/components/ui/page-shell"
import { Text } from "@/components/ui/text"
import { TenantUpdateView } from "@/features/tenants/components/tenant-update-view"
import { queryPlatformOwnerTenant } from "@/features/tenants/queries"
import { PageProps } from "@/lib/types"

const ParamsSchema = z.object({ id: z.string().default("") })

export default async function ({ params }: PageProps) {
  const { id } = ParamsSchema.parse(await params)
  const tenant = await queryPlatformOwnerTenant(id)

  if (tenant) {
    return <TenantUpdateView key={`${tenant.id}-${tenant.updatedAt}`} tenant={tenant} />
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
