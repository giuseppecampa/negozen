export const TAGS = {
  TENANT: (slug: string) => `tenants/${slug}`,
  TENANT_CUSTOMER_ORDERS: (tenantId: string, userId: string) => `orders/${tenantId}/${userId}`,
  TENANT_CUSTOMERS: (tenantId: string) => `tenant-customers/${tenantId}`,
  TENANT_ITEM: (tenantId: string, id: string) => `items/${tenantId}/${id}`,
  TENANT_ITEM_BRANDS: (tenantId: string) => `item-brands/${tenantId}`,
  TENANT_ITEM_CATEGORIES: (tenantId: string) => `item-categories/${tenantId}`,
  TENANT_ITEM_FILTERS: (tenantId: string) => `item-filters/${tenantId}`,
  TENANT_ITEM_SUGGESTIONS: (tenantId: string) => `item-suggestions/${tenantId}`,
  TENANT_ITEMS: (tenantId: string) => `items/${tenantId}`,
  TENANT_MEMBER: (tenantId: string, userId: string) => `tenant-members/${tenantId}/${userId}`,
  TENANT_ORDER_SUGGESTIONS: (tenantId: string) => `order-suggestions/${tenantId}`,
  TENANT_ORDERS: (tenantId: string) => `orders/${tenantId}`, // TODO: rename
  TENANTS: "tenants",
} as const
