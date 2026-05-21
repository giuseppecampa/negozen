"use server"

import "server-only"
import { getLocale, getTranslations } from "next-intl/server"
import { revalidatePath } from "next/cache"

import prisma from "@/clients/prisma.client"
import { ROUTES, TENANT_ROUTES } from "@/constants/routes.constants"
import { getPersonType, requireTenant } from "@/features/tenants/queries"
import { tenantRedirect } from "@/features/tenants/utils"
import { redirect } from "@/i18n/navigation"
import { createActionError, parseValues } from "@/utils/action.utils"

import { requirePlatformOwner, requireTenantCustomer } from "./dal"
import { CustomerProfileOutput, customerProfileSchema } from "./schema"

export async function redirectAfterAccess(revalidate?: boolean) {
  const [locale, { slug }, personType] = await Promise.all([
    getLocale(),
    requireTenant(),
    getPersonType(),
  ])

  if (revalidate) {
    revalidatePath(`/${locale}/${slug}`, "layout")
  }

  if (personType === "OWNER") {
    redirect({ href: `${ROUTES.OWNER_TENANTS}?welcome=1`, locale })
  }

  if (personType === "ADMIN") {
    tenantRedirect({ locale, path: `${TENANT_ROUTES.ADMIN_ITEMS}&welcome=1`, slug })
  }

  if (personType === "USER") {
    tenantRedirect({ locale, path: `${TENANT_ROUTES.USER_SETTINGS}?welcome=1`, slug })
  }

  tenantRedirect({ locale, path: `${TENANT_ROUTES.ANONYMOUS_HOME}?welcome=1`, slug })
}

export async function deleteExpiredSessions() {
  await requirePlatformOwner()
  try {
    const { count } = await prisma.session.deleteMany({
      where: { expiresAt: { lt: new Date() } },
    })
    const t = await getTranslations("actions.access")
    return { success: t("expiredSessionsDeleted", { count }) }
  } catch (error) {
    return createActionError(error)
  }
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

  const t = await getTranslations("actions.access")
  return { success: t("profileUpdated") }
}
