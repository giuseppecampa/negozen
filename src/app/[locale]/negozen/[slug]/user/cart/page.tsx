import { requireUser } from "@/features/access/dal"
import { queryCartWithItems } from "@/features/cart/queries"
import { queryTenantMember, requireTenant } from "@/features/tenants/queries"
import { TenantMemberRole } from "@/generated/prisma/client"

import PageClient from "./page.client"

export default async function () {
  const [tenant, user, tenantMember] = await Promise.all([
    requireTenant(),
    requireUser(),
    queryTenantMember(),
  ])
  const items = await queryCartWithItems(tenant.id, user.id)
  const isTenantMember = tenantMember?.role === TenantMemberRole.CUSTOMER
  return (
    <PageClient isTenantMember={isTenantMember} items={items.map((cartItem) => cartItem.item)} />
  )
}
