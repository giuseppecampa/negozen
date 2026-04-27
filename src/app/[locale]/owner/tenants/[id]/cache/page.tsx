import { getTranslations } from "next-intl/server"
import z from "zod"

import { PageShell } from "@/components/ui/page-shell"
import { Text } from "@/components/ui/text"
import { queryPlatformOwnerTenant } from "@/features/tenants/queries"
import { PageProps } from "@/lib/types"

import PageClient from "./page.client"

const ParamsSchema = z.object({ id: z.string().default("") })

export default async function ({ params }: PageProps) {
  const { id } = ParamsSchema.parse(await params)
  const tenant = await queryPlatformOwnerTenant(id)

  if (tenant) {
    return <PageClient tenant={tenant} />
  }

  const t = await getTranslations("pages.OwnerTenantCache")
  return (
    <PageShell centered offset="header">
      <Text align="center" tone="muted" variant="lead">
        {t("notFound")}
      </Text>
    </PageShell>
  )
}
