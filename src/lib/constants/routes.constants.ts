export const TENANT_ROUTES = {
  ACCESS: "/access",
  ACCESS_INVITATION: (token: string) => `/access/${token}?welcome=1`,
  ADMIN_ANALYTICS: "/admin/analytics",
  ADMIN_CUSTOMER_ORDERS: "/admin/orders",
  ADMIN_CUSTOMERS: "/admin/customers",
  ADMIN_ITEM: (id: string) => `/admin/items/${id}`,
  ADMIN_ITEMS: "/admin/items?pageSize=47",
  ADMIN_ITEMS_CREATE: "/admin/items/create",
  ADMIN_ORDERS: "/admin/orders?states=OPEN,ACCEPTED",
  ANONYMOUS_HOME: "/home",
  ANONYMOUS_HOME_PRIVACY: "/home/privacy",
  ANONYMOUS_ITEM: (id: string) => `/items/${id}`,
  ANONYMOUS_ITEMS: "/items",
  CUSTOMER_ORDERS: "/customer/orders?states=OPEN,ACCEPTED",
  USER_CART: "/user/cart",
  USER_SETTINGS: "/user/settings",
} as const

export const ROUTES = {
  ADMIN_ITEMS: (slug: string) => `/${slug}${TENANT_ROUTES.ADMIN_ITEMS}`,
  ANONYMOUS_HOME: (slug: string) => `/${slug}${TENANT_ROUTES.ANONYMOUS_HOME}`,
  HOME: "/",
  INVITE: (slug: string, token: string) => `/${slug}/invite/${token}`,
  OWNER_TENANT: (id: string) => `/owner/tenants/${id}`,
  OWNER_TENANT_CACHE: (id: string) => `/owner/tenants/${id}/cache`,
  OWNER_TENANTS: "/owner/tenants",
  OWNER_TENANTS_CREATE: "/owner/tenants/create",
} as const
