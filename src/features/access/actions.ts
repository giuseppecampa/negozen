"use server"

import "server-only"
import { getLocale, getTranslations } from "next-intl/server"
import { revalidatePath } from "next/cache"

import prisma from "@/clients/prisma.client"
import { ROUTES, TENANT_ROUTES } from "@/constants/routes.constants"
import { getPersonType, requireTenant } from "@/features/tenants/queries"
import { redirect } from "@/i18n/navigation"
import { createActionError, parseValues } from "@/utils/action.utils"
import { tenantRedirect } from "@/utils/tenant.utils"

import { requireTenantCustomer } from "./dal"
import { CustomerProfileOutput, customerProfileSchema } from "./schema"

export async function redirectAfterAccess(revalidate?: boolean) {
  const [locale, { slug }, personType] = await Promise.all([
    getLocale(),
    requireTenant(),
    getPersonType(),
  ])

  if (revalidate) {
    revalidatePath(`/${locale}/negozen/${slug}`, "layout") // TODO: remove "/negozen" for after project migration (negozen.it/[locale]/[tenant])
  }

  if (personType === "OWNER") {
    redirect({ href: `${ROUTES.NEGOZEN_OWNER_TENANTS}?welcome=1`, locale })
  }

  if (personType === "ADMIN") {
    tenantRedirect({ locale, path: `${TENANT_ROUTES.ADMIN_ITEMS}?welcome=1`, slug })
  }

  if (personType === "USER") {
    tenantRedirect({ locale, path: `${TENANT_ROUTES.USER_SETTINGS}?welcome=1`, slug })
  }

  tenantRedirect({ locale, path: `${TENANT_ROUTES.ANONYMOUS_HOME}?welcome=1`, slug })
}

export async function updateCustomerProfile(values: CustomerProfileOutput) {
  const parsed = await parseValues(customerProfileSchema, values)
  if (parsed.error) return parsed.error

  const { user } = await requireTenantCustomer()

  try {
    await prisma.user.update({ data: parsed.data, where: { id: user.id } })
  } catch (error) {
    return createActionError(error)
  }

  const t = await getTranslations("actions.auth")
  return { success: t("profileUpdated") }
}
