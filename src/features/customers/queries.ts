import "server-only"
import { cacheTag } from "next/cache"

import prisma from "@/clients/prisma.client"
import { TAGS } from "@/constants/tag.constants"
import { requireTenantAdmin } from "@/features/access/dal"
import { Tenant, TenantMemberRole, TenantMemberStatus } from "@/generated/prisma/client"
import { getUserDisplayName } from "@/lib/utils/user.utils"

const STATUS_PRIORITY: Record<TenantMemberStatus, number> = {
  [TenantMemberStatus.APPROVED]: 1,
  [TenantMemberStatus.REQUESTING]: 0,
}

async function cachedCustomers(tenant: Tenant) {
  "use cache"
  cacheTag(TAGS.TENANT_CUSTOMERS(tenant.id))

  const members = await prisma.tenantMember.findMany({
    include: {
      user: { select: { businessName: true, name: true, phoneNumber: true, surname: true } },
    },
    where: { role: TenantMemberRole.CUSTOMER, tenantId: tenant.id },
  })

  return members
    .map((member) => ({
      businessName: member.user.businessName,
      createdAt: member.createdAt,
      displayName: getUserDisplayName(member.user),
      id: member.id,
      name: member.user.name,
      phoneNumber: member.user.phoneNumber,
      status: member.status,
      surname: member.user.surname,
      userId: member.userId,
    }))
    .sort((a, b) => {
      const byStatus = STATUS_PRIORITY[a.status] - STATUS_PRIORITY[b.status]
      if (byStatus !== 0) return byStatus
      return a.displayName.localeCompare(b.displayName, undefined, { sensitivity: "base" })
    })
}

export async function queryCustomers() {
  const { tenant } = await requireTenantAdmin()
  return cachedCustomers(tenant)
}

export type Customer = Awaited<ReturnType<typeof cachedCustomers>>[number]
