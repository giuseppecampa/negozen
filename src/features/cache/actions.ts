"use server"

import "server-only"
import { getTranslations } from "next-intl/server"
import { updateTag } from "next/cache"

import { TAGS } from "@/constants/tag.constants"
import { requirePlatformOwner } from "@/features/access/dal"
import { createActionError } from "@/utils/action.utils"

export type RevalidateTenantTagInput =
  | { itemId: string; tag: "ITEM"; tenantId: string }
  | { slug: string; tag: "TENANT" }
  | { tag: "ITEM_BRANDS"; tenantId: string }
  | { tag: "ITEM_CATEGORIES"; tenantId: string }
  | { tag: "ITEM_FILTERS"; tenantId: string }
  | { tag: "ITEM_SUGGESTIONS"; tenantId: string }
  | { tag: "ITEMS"; tenantId: string }
  | { tag: "ORDER_SUGGESTIONS"; tenantId: string }
  | { tag: "ORDERS"; tenantId: string }
  | { tag: "CUSTOMER_ORDERS"; tenantId: string; userId: string }
  | { tag: "TENANT_CUSTOMERS"; tenantId: string }
  | { tag: "TENANT_MEMBER"; tenantId: string; userId: string }
  | { tag: "TENANTS" }

type TagResolvers = {
  [K in RevalidateTenantTagInput["tag"]]: (
    input: Extract<RevalidateTenantTagInput, { tag: K }>
  ) => string
}

const TAG_RESOLVERS: TagResolvers = {
  CUSTOMER_ORDERS: ({ tenantId, userId }) => TAGS.TENANT_CUSTOMER_ORDERS(tenantId, userId),
  ITEM: ({ itemId, tenantId }) => TAGS.TENANT_ITEM(tenantId, itemId),
  ITEM_BRANDS: ({ tenantId }) => TAGS.TENANT_ITEM_BRANDS(tenantId),
  ITEM_CATEGORIES: ({ tenantId }) => TAGS.TENANT_ITEM_CATEGORIES(tenantId),
  ITEM_FILTERS: ({ tenantId }) => TAGS.TENANT_ITEM_FILTERS(tenantId),
  ITEM_SUGGESTIONS: ({ tenantId }) => TAGS.TENANT_ITEM_SUGGESTIONS(tenantId),
  ITEMS: ({ tenantId }) => TAGS.TENANT_ITEMS(tenantId),
  ORDER_SUGGESTIONS: ({ tenantId }) => TAGS.TENANT_ORDER_SUGGESTIONS(tenantId),
  ORDERS: ({ tenantId }) => TAGS.TENANT_ORDERS(tenantId),
  TENANT: ({ slug }) => TAGS.TENANT(slug),
  TENANT_CUSTOMERS: ({ tenantId }) => TAGS.TENANT_CUSTOMERS(tenantId),
  TENANT_MEMBER: ({ tenantId, userId }) => TAGS.TENANT_MEMBER(tenantId, userId),
  TENANTS: () => TAGS.TENANTS,
}

export async function revalidateTenantTag(input: RevalidateTenantTagInput) {
  await requirePlatformOwner()

  try {
    const resolve = TAG_RESOLVERS[input.tag] as (_: RevalidateTenantTagInput) => string
    updateTag(resolve(input))
  } catch (error) {
    return createActionError(error)
  }

  const t = await getTranslations("actions.cache")
  return { success: t("tagInvalidated", { tag: input.tag }) }
}
