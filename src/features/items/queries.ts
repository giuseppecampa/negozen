import "server-only"
import { cacheLife, cacheTag } from "next/cache"

import prisma from "@/clients/prisma.client"
import { TAGS } from "@/constants/tag.constants"
import { canSeePrices, requireTenant } from "@/features/tenants/queries"
import { Prisma, Tenant } from "@/generated/prisma/client"

import { ITEM_DEFAULT_BRAND, ITEM_DEFAULT_CATEGORY } from "./constants"
import { getFilterValues, getSortingValues, ItemsSearchParams } from "./parsers"
import { normalizeItemForAttributes } from "./utils"

async function cachedItems(searchParams: ItemsSearchParams, tenant: Tenant) {
  "use cache"
  cacheTag(TAGS.TENANT_ITEMS(tenant.id))
  cacheLife("tagged")
  const q = searchParams.q.trim()
  const onlyAvailable = getFilterValues(searchParams, "onlyAvailable").length > 0
  const onlyDiscounted = getFilterValues(searchParams, "onlyDiscounted").length > 0
  const brands = getFilterValues(searchParams, "brand")
  const categories = getFilterValues(searchParams, "category")
  const where: Prisma.ItemWhereInput = {
    tenantId: tenant.id,
    ...(onlyAvailable && { available: true }),
    ...(brands.length > 0 && { brand: { in: brands } }),
    ...(categories.length > 0 && { category: { in: categories } }),
    ...(onlyDiscounted && { discount: { gt: 0 } }),
    ...(q && {
      OR: [
        { brand: { contains: q, mode: Prisma.QueryMode.insensitive } },
        { name: { contains: q, mode: Prisma.QueryMode.insensitive } },
        { category: { contains: q, mode: Prisma.QueryMode.insensitive } },
      ],
    }),
  }
  const [rows, totalCount] = await Promise.all([
    prisma.item.findMany({
      orderBy: getSortingValues(searchParams),
      skip: searchParams.pageIndex * searchParams.pageSize,
      take: searchParams.pageSize,
      where,
    }),
    prisma.item.count({ where }),
  ])
  return {
    rows,
    totalCount,
    totalPages: Math.max(1, Math.ceil(totalCount / searchParams.pageSize)),
  }
}

async function cachedRelatedItems(
  field: "brand" | "category",
  value: string,
  excludeId: string,
  take: number,
  tenant: Tenant
) {
  "use cache"
  cacheTag(TAGS.TENANT_ITEMS(tenant.id))
  cacheLife("tagged")
  const where: Prisma.ItemWhereInput = {
    [field]: value,
    id: { not: excludeId },
    tenantId: tenant.id,
  }
  const [rows, totalCount] = await Promise.all([
    prisma.item.findMany({ orderBy: [{ available: "desc" }, { name: "asc" }], take, where }),
    prisma.item.count({ where }),
  ])
  return { rows, totalCount }
}

async function cachedItem(id: string, tenant: Tenant) {
  "use cache"
  cacheTag(TAGS.TENANT_ITEM(tenant.id, id))
  cacheLife("tagged")
  return await prisma.item.findUnique({ where: { id, tenantId: tenant.id } })
}

async function cachedItemCategories(tenant: Tenant) {
  "use cache"
  cacheTag(TAGS.TENANT_ITEM_CATEGORIES(tenant.id))
  cacheLife("tagged")
  return await prisma.item
    .findMany({
      distinct: ["category"],
      orderBy: { category: "asc" },
      select: { category: true },
      where: { tenantId: tenant.id },
    })
    .then((items) => items.map((item) => item.category))
}

async function cachedItemBrands(tenant: Tenant) {
  "use cache"
  cacheTag(TAGS.TENANT_ITEM_BRANDS(tenant.id))
  cacheLife("tagged")
  return await prisma.item
    .findMany({
      distinct: ["brand"],
      orderBy: { brand: "asc" },
      select: { brand: true },
      where: { tenantId: tenant.id },
    })
    .then((items) => items.map((item) => item.brand))
}

async function cachedItemCategoryGroups(tenant: Tenant) {
  "use cache"
  cacheTag(TAGS.TENANT_ITEM_CATEGORIES(tenant.id))
  cacheLife("tagged")
  const groups = await prisma.item.groupBy({
    _count: { _all: true },
    by: ["category"],
    orderBy: [{ _count: { category: "desc" } }, { category: "asc" }],
    where: { category: { notIn: ["", ITEM_DEFAULT_CATEGORY] }, tenantId: tenant.id },
  })
  return groups.map((group) => ({ count: group._count._all, value: group.category }))
}

async function cachedItemBrandGroups(tenant: Tenant) {
  "use cache"
  cacheTag(TAGS.TENANT_ITEM_BRANDS(tenant.id))
  cacheLife("tagged")
  const groups = await prisma.item.groupBy({
    _count: { _all: true },
    by: ["brand"],
    orderBy: [{ _count: { brand: "desc" } }, { brand: "asc" }],
    where: { brand: { notIn: ["", ITEM_DEFAULT_BRAND] }, tenantId: tenant.id },
  })
  return groups.map((group) => ({ count: group._count._all, value: group.brand }))
}

async function cachedItemFilters(searchParams: ItemsSearchParams, tenant: Tenant) {
  "use cache"
  cacheTag(TAGS.TENANT_ITEM_FILTERS(tenant.id))
  cacheLife("tagged")
  const q = searchParams.q.trim()
  const where: Prisma.ItemWhereInput = {
    ...(q && {
      OR: [
        { brand: { contains: q, mode: "insensitive" } },
        { name: { contains: q, mode: "insensitive" } },
        { category: { contains: q, mode: "insensitive" } },
      ],
    }),
    tenantId: tenant.id,
  }
  const [categories, brands, availability, discounts] = await Promise.all([
    prisma.item.findMany({
      distinct: ["category"],
      orderBy: { category: "asc" },
      select: { category: true },
      where,
    }),
    prisma.item.findMany({
      distinct: ["brand"],
      orderBy: { brand: "asc" },
      select: { brand: true },
      where,
    }),
    prisma.item.findFirst({ select: { id: true }, where: { ...where, available: true } }),
    prisma.item.findFirst({ select: { id: true }, where: { ...where, discount: { not: null } } }),
  ])
  return [
    { filters: availability ? ["Solo disponibili"] : [], id: "onlyAvailable" },
    { filters: discounts ? ["Solo scontati"] : [], id: "onlyDiscounted" },
    {
      filters: categories.map((c) => c.category).filter(Boolean),
      id: "category",
      title: "Categorie",
    },
    { filters: brands.map((b) => b.brand).filter(Boolean), id: "brand", title: "Brand" },
  ]
}

async function cachedItemSuggestions(tenant: Tenant) {
  "use cache"
  cacheTag(TAGS.TENANT_ITEM_SUGGESTIONS(tenant.id))
  cacheLife("tagged")
  const fields = ["category", "brand", "name"] as const
  const suggestions = await Promise.all(
    fields.map((field) =>
      prisma.item.findMany({
        distinct: [field],
        select: { [field]: true },
        where: { tenantId: tenant.id },
      })
    )
  )
  const values = suggestions.flatMap((items, i) => items.map((item) => item[fields[i]]))
  return [...new Set(values)].map((s) => ({ label: s, value: s }))
}

export function stripPrices<
  T extends { discount: null | number; effectivePrice: null | number; price: null | number },
>(item: T): T {
  return { ...item, effectivePrice: null, price: null }
}

export async function queryItems(searchParams: ItemsSearchParams) {
  const tenant = await requireTenant()
  const result = await cachedItems(searchParams, tenant)
  const normalized = result.rows.map((row) =>
    normalizeItemForAttributes(row, tenant.enabledAttributes)
  )
  const rows = (await canSeePrices()) ? normalized : normalized.map(stripPrices)
  return { ...result, rows }
}

export async function queryRelatedItems(
  field: "brand" | "category",
  value: string,
  excludeId: string,
  take: number
) {
  if (!value) return { rows: [], totalCount: 0 }
  const tenant = await requireTenant()
  const result = await cachedRelatedItems(field, value, excludeId, take, tenant)
  const normalized = result.rows.map((row) =>
    normalizeItemForAttributes(row, tenant.enabledAttributes)
  )
  const rows = (await canSeePrices()) ? normalized : normalized.map(stripPrices)
  return { ...result, rows }
}

export async function queryItem(id: string) {
  const tenant = await requireTenant()
  const item = await cachedItem(id, tenant)
  if (!item) return item
  const normalized = normalizeItemForAttributes(item, tenant.enabledAttributes)
  return (await canSeePrices()) ? normalized : stripPrices(normalized)
}

export async function queryItemCategories() {
  return cachedItemCategories(await requireTenant())
}

export async function queryItemBrands() {
  return cachedItemBrands(await requireTenant())
}

export async function queryItemCategoryGroups() {
  return cachedItemCategoryGroups(await requireTenant())
}

export async function queryItemBrandGroups() {
  return cachedItemBrandGroups(await requireTenant())
}

export async function queryItemFilters(searchParams: ItemsSearchParams) {
  return cachedItemFilters(searchParams, await requireTenant())
}

export async function queryItemSuggestions() {
  return cachedItemSuggestions(await requireTenant())
}

export async function queryExistingField(
  field: "brand" | "category",
  value: string,
  tenantId: string
) {
  if (!value) return value
  const existing = await prisma.item.findFirst({
    select: { brand: true, category: true },
    where: { [field]: { equals: value, mode: "insensitive" }, tenantId },
  })
  return existing ? existing[field] : value
}
