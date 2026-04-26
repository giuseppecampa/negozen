export const TENANT_ROUTES = {
  ACCESS: "/access",
  ACCESS_INVITATION: (token: string) => `/access/${token}`,
  ADMIN_CUSTOMERS: "/admin/customers",
  ADMIN_ITEM: (id: string) => `/admin/items/${id}`,
  ADMIN_ITEMS: "/admin/items",
  ADMIN_ITEMS_CREATE: "/admin/items/create",
  ADMIN_ORDERS: "/admin/orders",
  ADMIN_STATISTICS: "/admin/statistics",
  ANONYMOUS_HOME: "/home",
  ANONYMOUS_ITEM: (id: string) => `/items/${id}`,
  ANONYMOUS_ITEMS: "/items",
  CUSTOMER_FAVORITES: "/customer/favorites",
  CUSTOMER_ORDERS: "/customer/orders",
  USER_CART: "/user/cart",
  USER_SETTINGS: "/user/settings",
} as const

export const ROUTES = {
  HOME: "/",
  NEGOZEN_ADMIN_ITEMS: (slug: string) => `/${slug}${TENANT_ROUTES.ADMIN_ITEMS}`,
  NEGOZEN_ANONYMOUS_HOME: (slug: string) => `/${slug}${TENANT_ROUTES.ANONYMOUS_HOME}`,
  NEGOZEN_HOME: "",
  NEGOZEN_INVITE: (slug: string, token: string) => `/${slug}/invite/${token}`,
  NEGOZEN_OWNER_TENANT: (id: string) => `/owner/tenants/${id}`,
  NEGOZEN_OWNER_TENANT_CACHE: (id: string) => `/owner/tenants/${id}/cache`,
  NEGOZEN_OWNER_TENANTS: "/owner/tenants",
  NEGOZEN_OWNER_TENANTS_CREATE: "/owner/tenants/create",
} as const
