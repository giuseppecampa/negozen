"use server"

import "server-only"
import { updateTag } from "next/cache"

import prisma from "@/clients/prisma.client"
import { TAGS } from "@/constants/tag.constants"
import { requireTenantAdmin } from "@/features/access/dal"
import { TenantMemberStatus } from "@/generated/prisma/client"
import { createActionError } from "@/utils/action.utils"

export async function approveCustomer(tenantMemberId: string) {
  const { tenant } = await requireTenantAdmin()
  try {
    const member = await prisma.tenantMember.update({
      data: { status: TenantMemberStatus.APPROVED },
      where: { id: tenantMemberId, tenantId: tenant.id },
    })
    updateTag(TAGS.TENANT_CUSTOMERS(tenant.id))
    updateTag(TAGS.TENANT_MEMBER(tenant.id, member.userId))
    return { success: "Cliente approvato" }
  } catch (error) {
    return createActionError(error)
  }
}

export async function rejectCustomer(tenantMemberId: string) {
  const { tenant } = await requireTenantAdmin()
  try {
    const member = await prisma.tenantMember.delete({
      where: { id: tenantMemberId, tenantId: tenant.id },
    })
    updateTag(TAGS.TENANT_CUSTOMERS(tenant.id))
    updateTag(TAGS.TENANT_MEMBER(tenant.id, member.userId))
    return { success: "Cliente bloccato" }
  } catch (error) {
    return createActionError(error)
  }
}
