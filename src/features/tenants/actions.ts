"use server"

import "server-only"
import { getLocale, getTranslations } from "next-intl/server"
import { revalidatePath, updateTag } from "next/cache"

import prisma from "@/clients/prisma.client"
import { ROUTES, TENANT_ROUTES } from "@/constants/routes.constants"
import { TAGS } from "@/constants/tag.constants"
import { CustomerRequestEmail } from "@/emails/customer-request.email"
import { requirePlatformOwner, requireUser } from "@/features/access/dal"
import { getUser } from "@/features/access/queries"
import { CustomerProfileOutput, customerProfileSchema } from "@/features/access/schema"
import { ItemAttributeKey } from "@/features/items/constants"
import { tenantRedirect } from "@/features/tenants/utils"
import { TenantMemberRole, TenantMemberStatus, TenantPriceDisplay } from "@/generated/prisma/client"
import { redirect } from "@/i18n/navigation"
import { sendEmail } from "@/services/email.service"
import { createActionError, parseValues } from "@/utils/action.utils"
import { getUserDisplayName } from "@/utils/user.utils"

import { queryTenantInvite, requireTenant } from "./queries"
import {
  CreateTenantOutput,
  createTenantSchema,
  tenantAdapter,
  UpdateTenantOutput,
  updateTenantSchema,
} from "./schema"

const TENANT_PRISMA_ERRORS = { P2002: "actions.tenants.slugAlreadyExists" }

export async function createTenant(values: CreateTenantOutput) {
  await requirePlatformOwner()

  const parsed = await parseValues(createTenantSchema, values)
  if (parsed.error) return parsed.error

  try {
    await prisma.tenant.create({ data: tenantAdapter.toData(parsed.data) })
  } catch (error) {
    return createActionError(error, TENANT_PRISMA_ERRORS)
  }

  updateTag(TAGS.TENANTS)
  redirect({ href: `${ROUTES.OWNER_TENANTS}?welcome=1`, locale: await getLocale() })
}

export async function updateTenant(values: UpdateTenantOutput) {
  await requirePlatformOwner()

  const parsed = await parseValues(updateTenantSchema, values)
  if (parsed.error) return parsed.error

  const { id } = parsed.data
  try {
    await prisma.tenant.update({ data: tenantAdapter.toData(parsed.data), where: { id } })
  } catch (error) {
    return createActionError(error, TENANT_PRISMA_ERRORS)
  }

  updateTag(TAGS.TENANTS)
  updateTag(TAGS.TENANT(parsed.data.slug))
}

export async function setTenantIsActive(tenantId: string, isActive: boolean) {
  await requirePlatformOwner()

  let slug: string
  try {
    const tenant = await prisma.tenant.update({
      data: { isActive },
      select: { slug: true },
      where: { id: tenantId },
    })
    slug = tenant.slug
  } catch (error) {
    return createActionError(error)
  }

  updateTag(TAGS.TENANTS)
  updateTag(TAGS.TENANT(slug))
}

export async function setTenantEnabledAttribute(
  tenantId: string,
  attributeKey: ItemAttributeKey,
  isEnabled: boolean
) {
  await requirePlatformOwner()

  let slug: string
  try {
    const current = await prisma.tenant.findUniqueOrThrow({
      select: { enabledAttributes: true, slug: true },
      where: { id: tenantId },
    })
    const set = new Set(current.enabledAttributes)
    if (isEnabled) set.add(attributeKey)
    else set.delete(attributeKey)
    await prisma.tenant.update({
      data: { enabledAttributes: Array.from(set) },
      where: { id: tenantId },
    })
    slug = current.slug
  } catch (error) {
    return createActionError(error)
  }

  updateTag(TAGS.TENANTS)
  updateTag(TAGS.TENANT(slug))
  updateTag(TAGS.TENANT_ITEMS(tenantId))
  updateTag(TAGS.TENANT_ITEM_FILTERS(tenantId))
}

export async function createTenantInvite(tenantId: string) {
  await requirePlatformOwner()

  const { slug } = await prisma.tenant.findUniqueOrThrow({
    where: { id: tenantId },
  })

  const { token } = await prisma.tenantInvite.create({
    data: {
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      role: TenantMemberRole.ADMIN,
      tenantId,
    },
    select: { token: true },
  })

  return { inviteUrl: `${ROUTES.INVITE(slug, token)}?welcome=1` }
}

export async function acceptTenantInvite(token: string) {
  const [t, invite] = await Promise.all([
    getTranslations("actions.tenants"),
    queryTenantInvite(token),
  ])

  if (!invite) {
    return createActionError(t("invalidInvite"))
  }

  const user = await getUser()
  if (!user) {
    return createActionError(t("loginRequired"))
  }

  try {
    await prisma.$transaction([
      prisma.tenantMember.upsert({
        create: {
          role: invite.role,
          status: TenantMemberStatus.APPROVED,
          tenantId: invite.tenant.id,
          userId: user.id,
        },
        update: {
          role: invite.role,
          status: TenantMemberStatus.APPROVED,
        },
        where: {
          userId_tenantId: { tenantId: invite.tenant.id, userId: user.id },
        },
      }),
      prisma.tenantInvite.delete({
        where: { id: invite.id },
      }),
    ])
  } catch (error) {
    return createActionError(error)
  }

  updateTag(TAGS.TENANT_CUSTOMERS(invite.tenant.id))
  updateTag(TAGS.TENANT_MEMBER(invite.tenant.id, user.id))

  tenantRedirect({
    locale: await getLocale(),
    path: TENANT_ROUTES.ADMIN_ITEMS,
    slug: invite.tenant.slug,
  })
}

export async function requestTenantMembership(values: CustomerProfileOutput) {
  const parsed = await parseValues(customerProfileSchema, values)
  if (parsed.error) return parsed.error

  const [user, tenant] = await Promise.all([requireUser(), requireTenant()])

  try {
    await prisma.$transaction([
      prisma.user.update({ data: parsed.data, where: { id: user.id } }),
      prisma.tenantMember.upsert({
        create: {
          role: TenantMemberRole.CUSTOMER,
          status: TenantMemberStatus.REQUESTING,
          tenantId: tenant.id,
          userId: user.id,
        },
        update: { status: TenantMemberStatus.REQUESTING },
        where: { userId_tenantId: { tenantId: tenant.id, userId: user.id } },
      }),
    ])

    try {
      if (tenant.email && process.env.NEXT_PUBLIC_APP_URL) {
        const emailLocale = "it"
        const tEmails = await getTranslations({
          locale: emailLocale,
          namespace: "emails.customerRequest",
        })
        const customerName = getUserDisplayName({ ...user, ...parsed.data })
        await sendEmail({
          subject: tEmails("subject", {
            customerName,
            tenantName: tenant.name,
          }),
          template: CustomerRequestEmail({
            ctaUrl: `${process.env.NEXT_PUBLIC_APP_URL}/${tenant.slug}${TENANT_ROUTES.ADMIN_CUSTOMERS}`,
            customerName,
            customerPhoneNumber: user.phoneNumber,
            locale: emailLocale,
            t: tEmails,
            tenantName: tenant.name,
          }),
          to: tenant.email,
        })
      }
    } catch (error) {
      console.error("[email] customer request failed", error)
    }
  } catch (error) {
    return createActionError(error)
  }

  updateTag(TAGS.TENANT_CUSTOMERS(tenant.id))
  updateTag(TAGS.TENANT_MEMBER(tenant.id, user.id))
  revalidatePath(`/${tenant.slug}${TENANT_ROUTES.USER_SETTINGS}`)

  const t = await getTranslations("actions.tenants")
  return { success: t("membershipRequested") }
}

export async function setTenantPriceDisplay(tenantId: string, priceDisplay: TenantPriceDisplay) {
  await requirePlatformOwner()

  let slug: string
  try {
    const tenant = await prisma.tenant.update({
      data: { priceDisplay },
      select: { slug: true },
      where: { id: tenantId },
    })
    slug = tenant.slug
  } catch (error) {
    return createActionError(error)
  }

  updateTag(TAGS.TENANTS)
  updateTag(TAGS.TENANT(slug))
}
