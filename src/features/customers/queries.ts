import "server-only"
import { cacheTag } from "next/cache"

import prisma from "@/clients/prisma.client"
import { TAGS } from "@/constants/tag.constants"
import { requireTenantAdmin } from "@/features/access/dal"
import { mapCustomer } from "@/features/customers/utils"
import { Tenant, TenantMemberRole, TenantMemberStatus } from "@/generated/prisma/client"
import { getUserDisplayName } from "@/utils/user.utils"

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

  return members.map(mapCustomer).sort((a, b) => {
    const byStatus = STATUS_PRIORITY[a.status] - STATUS_PRIORITY[b.status]
    if (byStatus !== 0) return byStatus
    if (a.status === TenantMemberStatus.REQUESTING) {
      return b.updatedAt.getTime() - a.updatedAt.getTime()
    }
    return getUserDisplayName(a).localeCompare(getUserDisplayName(b), undefined, {
      sensitivity: "base",
    })
  })
}

export async function queryAdminRequestingCustomersCount(tenantId: string) {
  "use cache"
  cacheTag(TAGS.TENANT_CUSTOMERS(tenantId))
  return prisma.tenantMember.count({
    where: { role: TenantMemberRole.CUSTOMER, status: TenantMemberStatus.REQUESTING, tenantId },
  })
}

export async function queryCustomers() {
  const { tenant } = await requireTenantAdmin()
  return cachedCustomers(tenant)
}
