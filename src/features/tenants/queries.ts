import "server-only"
import { getLocale } from "next-intl/server"
import { cacheLife, cacheTag } from "next/cache"
import { cache } from "react"

import prisma from "@/clients/prisma.client"
import { ROUTES } from "@/constants/routes.constants"
import { TAGS } from "@/constants/tag.constants"
import { requirePlatformOwner } from "@/features/access/dal"
import { getUser } from "@/features/access/queries"
import { Tenant, TenantMemberRole, TenantMemberStatus, UserRole } from "@/generated/prisma/client"
import { redirect } from "@/i18n/navigation"
import { getTenantSlug } from "@/utils/ssr.utils"

async function cachedAllTenants() {
  "use cache"
  cacheTag(TAGS.TENANTS)
  cacheLife("tagged")
  return await prisma.tenant.findMany({ orderBy: { createdAt: "desc" } })
}

async function cachedTenant(slug: string) {
  "use cache"
  cacheTag(TAGS.TENANT(slug), TAGS.TENANTS)
  cacheLife("tagged")
  return await prisma.tenant.findUnique({ where: { isActive: true, slug } })
}

async function cachedTenantMember(tenantId: string, userId: string) {
  "use cache"
  cacheTag(TAGS.TENANT_MEMBER(tenantId, userId))
  cacheLife("tagged")
  return await prisma.tenantMember.findUnique({ where: { userId_tenantId: { tenantId, userId } } })
}

async function cachedTenantById(id: string) {
  "use cache"
  cacheTag(TAGS.TENANTS)
  cacheLife("tagged")
  return await prisma.tenant.findUnique({ where: { id } })
}

export async function queryPlatformOwnerTenants() {
  await requirePlatformOwner()
  return await cachedAllTenants()
}

export async function queryPlatformOwnerTenant(id: string) {
  await requirePlatformOwner()
  return await cachedTenantById(id)
}

export async function queryTenants() {
  "use cache"
  cacheTag(TAGS.TENANTS)
  cacheLife("tagged")
  return await prisma.tenant.findMany({ where: { isActive: true } })
}

export const requireTenant = cache(async function () {
  const tenant = await cachedTenant(await getTenantSlug())
  if (!tenant) {
    redirect({ href: ROUTES.HOME, locale: await getLocale() })
  }
  return tenant as Tenant
})

export const queryTenantMember = cache(async function () {
  const [tenant, user] = await Promise.all([requireTenant(), getUser()])
  if (user) {
    return cachedTenantMember(tenant.id, user.id)
  }
  return null
})

export const canSeePrices = cache(async function () {
  const type = await getPersonType()
  if (type === "OWNER" || type === "ADMIN") return true

  const tenant = await requireTenant()
  if (!tenant.isApprovalRequired) return true

  const tenantMember = await queryTenantMember()
  return tenantMember?.status === TenantMemberStatus.APPROVED
})

export async function queryTenantInvite(token: string) {
  const invite = await prisma.tenantInvite.findUnique({
    include: { tenant: { select: { id: true, name: true, slug: true } } },
    where: { token },
  })
  if (!invite || invite.expiresAt < new Date()) return null
  return invite
}

export const getPersonType = cache(async function () {
  const user = await getUser()
  if (user?.role === UserRole.PLATFORM_OWNER) return "OWNER"
  const tenantMember = await queryTenantMember()
  if (tenantMember?.role === TenantMemberRole.ADMIN) return "ADMIN"
  if (
    tenantMember?.role === TenantMemberRole.CUSTOMER &&
    tenantMember.status === TenantMemberStatus.APPROVED
  ) {
    return "CUSTOMER"
  }
  if (await getUser()) return "USER"
  return "ANONYMOUS"
})

export type PersonType = Awaited<ReturnType<typeof getPersonType>>
