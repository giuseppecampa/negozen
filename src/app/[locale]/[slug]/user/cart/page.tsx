import { requireUser } from "@/features/access/dal"
import { queryCartWithItems } from "@/features/cart/queries"
import { queryTenantMember, requireTenant } from "@/features/tenants/queries"
import { TenantMemberRole, TenantMemberStatus } from "@/generated/prisma/client"

import PageClient from "./page.client"

export default async function () {
  const [tenant, user, tenantMember] = await Promise.all([
    requireTenant(),
    requireUser(),
    queryTenantMember(),
  ])
  const items = await queryCartWithItems(tenant.id, user.id)
  const isCustomer = tenantMember?.role === TenantMemberRole.CUSTOMER
  const isTenantMember = isCustomer && tenantMember.status === TenantMemberStatus.APPROVED
  const isPendingApproval = isCustomer && tenantMember.status === TenantMemberStatus.REQUESTING
  return (
    <PageClient
      isPendingApproval={isPendingApproval}
      isTenantMember={isTenantMember}
      items={items.map((cartItem) => cartItem.item)}
    />
  )
}
