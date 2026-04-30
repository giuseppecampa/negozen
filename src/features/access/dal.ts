import { getLocale } from "next-intl/server"
import { cache } from "react"

import { ROUTES, TENANT_ROUTES } from "@/constants/routes.constants"
import { queryTenantMember, requireTenant } from "@/features/tenants/queries"
import { TenantMemberRole, User, UserRole } from "@/generated/prisma/client"
import { redirect } from "@/i18n/navigation"
import { tenantRedirect } from "@/features/tenants/utils"

import { getUser } from "./queries"

export const requireUser = cache(async function () {
  const user = await getUser()
  if (!user) {
    const [tenant, locale] = await Promise.all([requireTenant(), getLocale()])
    tenantRedirect({ locale, path: TENANT_ROUTES.ACCESS, slug: tenant.slug })
  }
  return user as User
})

export const requirePlatformOwner = cache(async function () {
  const user = await requireUser()
  if (user.role !== UserRole.PLATFORM_OWNER) {
    redirect({ href: ROUTES.HOME, locale: await getLocale() })
  }
  return user
})

export const requireTenantAdmin = cache(async function () {
  const [user, tenant, tenantMember] = await Promise.all([
    requireUser(),
    requireTenant(),
    queryTenantMember(),
  ])
  if (user.role !== UserRole.PLATFORM_OWNER && tenantMember?.role !== TenantMemberRole.ADMIN) {
    tenantRedirect({
      locale: await getLocale(),
      path: TENANT_ROUTES.ANONYMOUS_HOME,
      slug: tenant.slug,
    })
  }
  return { tenant, tenantMember, user }
})

export const requireTenantCustomer = cache(async function () {
  const [user, tenant, tenantMember] = await Promise.all([
    requireUser(),
    requireTenant(),
    queryTenantMember(),
  ])
  if (tenantMember?.role !== TenantMemberRole.CUSTOMER) {
    tenantRedirect({
      locale: await getLocale(),
      path: TENANT_ROUTES.ANONYMOUS_HOME,
      slug: tenant.slug,
    })
  }
  return { tenant, tenantMember, user }
})

export const requireNotAdminOrOwner = cache(async function () {
  const [user, tenant, tenantMember] = await Promise.all([
    getUser(),
    requireTenant(),
    queryTenantMember(),
  ])
  if (user?.role === UserRole.PLATFORM_OWNER || tenantMember?.role === TenantMemberRole.ADMIN) {
    tenantRedirect({
      locale: await getLocale(),
      path: TENANT_ROUTES.ADMIN_ITEMS,
      slug: tenant.slug,
    })
  }
  return { tenant, tenantMember, user }
})
