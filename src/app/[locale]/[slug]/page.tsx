import { getLocale } from "next-intl/server"

import { TENANT_ROUTES } from "@/constants/routes.constants"
import { requireTenant } from "@/features/tenants/queries"
import { tenantRedirect } from "@/features/tenants/utils"

export default async function () {
  const [locale, { slug }] = await Promise.all([getLocale(), requireTenant()])
  tenantRedirect({
    locale,
    path: `${TENANT_ROUTES.ANONYMOUS_HOME}?welcome=1`,
    slug,
  })
}
