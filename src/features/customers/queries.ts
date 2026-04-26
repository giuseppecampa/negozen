import "server-only"
import { ColumnFiltersState, SortingState } from "@tanstack/react-table"
import { getTranslations } from "next-intl/server"
import { cacheTag } from "next/cache"

import prisma from "@/clients/prisma.client"
import { TAGS } from "@/constants/tag.constants"
import { requireTenantAdmin } from "@/features/access/dal"
import { Prisma, Tenant, TenantMemberRole, TenantMemberStatus } from "@/generated/prisma/client"
import { safeArray } from "@/utils/safety.utils"

async function cachedCustomersFiltersOptions(tenant: Tenant) {
  "use cache"
  cacheTag(TAGS.TENANT_CUSTOMERS(tenant.id))
  return {
    status: await prisma.tenantMember
      .findMany({ distinct: ["status"], select: { status: true } })
      .then((states) => states.map(({ status }) => status)),
  }
}

async function cachedCustomers({
  filters,
  pageIndex,
  pageSize,
  sorting,
  tenant,
}: {
  filters: ColumnFiltersState
  pageIndex: number
  pageSize: number
  sorting: SortingState
  tenant: Tenant
}) {
  "use cache"
  cacheTag(TAGS.TENANT_CUSTOMERS(tenant.id))

  const statusFilter = filters.find((f) => f.id === "status")?.value as
    | TenantMemberStatus[]
    | undefined

  const orderBy: Prisma.TenantMemberOrderByWithRelationInput[] =
    sorting.length > 0
      ? sorting.map(({ desc, id }) => {
          const dir = desc ? Prisma.SortOrder.desc : Prisma.SortOrder.asc
          for (const filter of ["createdAt", "businessName", "name", "surname"]) {
            if (id === filter) {
              return { user: { [filter]: dir } }
            }
          }
          return {}
        })
      : [{ createdAt: Prisma.SortOrder.desc }]

  const where: Prisma.TenantMemberWhereInput = {
    role: TenantMemberRole.CUSTOMER,
    tenantId: tenant.id,
    ...(safeArray(statusFilter).length > 0 && { status: { in: statusFilter } }),
  }

  const [members, total] = await Promise.all([
    prisma.tenantMember.findMany({
      include: {
        user: { select: { businessName: true, name: true, phoneNumber: true, surname: true } },
      },
      orderBy,
      skip: pageIndex * pageSize,
      take: pageSize,
      where,
    }),
    prisma.tenantMember.count({ where }),
  ])

  const rows = members.map((member) => ({
    businessName: member.user.businessName,
    createdAt: member.createdAt,
    id: member.id,
    name: member.user.name,
    phoneNumber: member.user.phoneNumber,
    status: member.status,
    surname: member.user.surname,
    userId: member.userId,
  }))

  return { rows, totalPages: Math.ceil(total / pageSize) }
}

export async function queryCustomersFiltersOptions() {
  const [{ tenant }, t] = await Promise.all([
    requireTenantAdmin(),
    getTranslations("enums.TenantMemberStatus"),
  ])
  const { status } = await cachedCustomersFiltersOptions(tenant)
  return {
    status: status.map((value) => ({ label: t(value as TenantMemberStatus), value })),
  }
}

export async function queryCustomers({
  filters,
  pageIndex,
  pageSize,
  sorting,
}: {
  filters: ColumnFiltersState
  pageIndex: number
  pageSize: number
  sorting: SortingState
}) {
  const { tenant } = await requireTenantAdmin()
  return cachedCustomers({ filters, pageIndex, pageSize, sorting, tenant })
}
