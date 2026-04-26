import { getLocale } from "next-intl/server"
import z from "zod"

import { Heading } from "@/components/ui/heading"
import { PageShell } from "@/components/ui/page-shell"
import { Text } from "@/components/ui/text"
import { TENANT_ROUTES } from "@/constants/routes.constants"
import { getUser } from "@/features/access/queries"
import { acceptTenantInvite } from "@/features/tenants/actions"
import { queryTenantInvite } from "@/features/tenants/queries"
import { PageProps } from "@/lib/types"
import { tenantRedirect } from "@/utils/tenant.utils"

const ParamsSchema = z.object({ token: z.string().default("") })

export default async function ({ params }: PageProps) {
  const { token } = ParamsSchema.parse(await params)

  const invite = await queryTenantInvite(token)

  if (!invite) {
    return (
      <PageShell centered className="p-4" offset="header-footer">
        <Heading align="center" as="h1">
          {"Invito non valido"}
        </Heading>
        <Text align="center" className="mt-2" tone="muted">
          {"Questo link di invito non è valido o è scaduto."}
        </Text>
      </PageShell>
    )
  }

  if (await getUser()) {
    try {
      await acceptTenantInvite(token).catch(() => {})
    } catch {
      return (
        <PageShell centered className="p-4" offset="header-footer">
          <Heading align="center" as="h1">
            {"Errore"}
          </Heading>
          <Text align="center" className="mt-2" tone="muted">
            {"Si è verificato un errore nell'accettazione dell'invito."}
          </Text>
        </PageShell>
      )
    }
  }

  tenantRedirect({
    locale: await getLocale(),
    path: TENANT_ROUTES.ACCESS_INVITATION(token),
    slug: invite.tenant.slug,
  })

  return null
}
