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
  NEGOZEN_ADMIN_ITEMS: (slug: string) => `/negozen/${slug}${TENANT_ROUTES.ADMIN_ITEMS}`, // TODO: remove "/negozen" for after project migration (negozen.it/[locale]/[tenant])
  NEGOZEN_ANONYMOUS_HOME: (slug: string) => `/negozen/${slug}${TENANT_ROUTES.ANONYMOUS_HOME}`, // TODO: remove "/negozen" for after project migration (negozen.it/[locale]/[tenant])
  NEGOZEN_HOME: "/negozen",
  NEGOZEN_INVITE: (slug: string, token: string) => `/negozen/${slug}/invite/${token}`,
  NEGOZEN_OWNER_TENANT: (id: string) => `/negozen/owner/tenants/${id}`,
  NEGOZEN_OWNER_TENANT_CACHE: (id: string) => `/negozen/owner/tenants/${id}/cache`,
  NEGOZEN_OWNER_TENANTS: "/negozen/owner/tenants",
  NEGOZEN_OWNER_TENANTS_CREATE: "/negozen/owner/tenants/create",
  SHOWCASES: "/showcases",
  SHOWCASES_POKEDEX: "/showcases/pokedex",
  SHOWCASES_POKEMON: (id: number) => `/showcases/pokedex/${id}`,
} as const

export const SHOWCASES_ROUTES = [
  { name: "Breadcrumbs", path: "/showcases/breadcrumbs" },
  { name: "Button", path: "/showcases/button" },
  { name: "Colors", path: "/showcases/colors" },
  { name: "DataTable", path: "/showcases/data-table" },
  { name: "Dialog", path: "/showcases/dialog" },
  { name: "Drawer", path: "/showcases/drawer" },
  { name: "Loader", path: "/showcases/loader" },
  { name: "InputAutocomplete", path: "/showcases/input-autocomplete" },
  { name: "InputDate", path: "/showcases/input-date" },
  { name: "InputSelect", path: "/showcases/input-select" },
  { name: "InputSwitch", path: "/showcases/input-switch" },
  { name: "InputText", path: "/showcases/input-text" },
  { name: "ReactHookForm", path: "/showcases/react-hook-form" },
  { name: "ScrollArea", path: "/showcases/scroll-area" },
  { name: "Skeleton", path: "/showcases/skeleton" },
  { name: "Sonner", path: "/showcases/sonner" },
  { name: "Typography", path: "/showcases/typography" },
] as const
