import { NavigatorBadges } from "@/components/app/app-navigator"
import { AppScreen } from "@/components/app/app-screen"
import { TENANT_ROUTES } from "@/constants/routes.constants"
import { getUser } from "@/features/access/queries"
import { queryCart } from "@/features/cart/queries"
import { queryAdminRequestingCustomersCount } from "@/features/customers/queries"
import { isItemAttributeKey } from "@/features/items/utils"
import { queryAdminOpenOrdersCount, queryCustomerOpenOrdersCount } from "@/features/orders/queries"
import { canSeePrices, getPersonType, requireTenant } from "@/features/tenants/queries"
import { LayoutProps } from "@/lib/types"
import { CartProvider } from "@/providers/cart.provider"
import { TenantProvider } from "@/providers/tenant.provider"

export async function generateMetadata() {
  const tenant = await requireTenant()
  const appUrl = process.env.NEXT_PUBLIC_APP_URL
  if (!appUrl) {
    throw new Error("NEXT_PUBLIC_APP_URL not found")
  }
  return {
    icons: {
      apple: tenant.logoUrl,
      icon: tenant.logoUrl,
      shortcut: tenant.logoUrl,
    },
    metadataBase: new URL(appUrl),
    openGraph: { images: [tenant.logoUrl] },
    title: tenant.name,
    twitter: { images: [tenant.logoUrl] },
  }
}

export default async function ({ children }: LayoutProps) {
  const [tenant, user, personType, showPrices] = await Promise.all([
    requireTenant(),
    getUser(),
    getPersonType(),
    canSeePrices(),
  ])

  const canUseCart = !!user && personType !== "OWNER" && personType !== "ADMIN"
  const initialServerItems = canUseCart ? await queryCart(tenant.id, user.id) : []

  let navigatorBadges: NavigatorBadges | undefined

  if (personType === "ADMIN" || personType === "OWNER") {
    const [openOrdersCount, requestingCustomersCount] = await Promise.all([
      queryAdminOpenOrdersCount(tenant.id),
      queryAdminRequestingCustomersCount(tenant.id),
    ])
    navigatorBadges = {
      [TENANT_ROUTES.ADMIN_CUSTOMERS]: requestingCustomersCount,
      [TENANT_ROUTES.ADMIN_ORDERS]: openOrdersCount,
    }
  } else if (personType === "CUSTOMER" && user) {
    const openOrdersCount = await queryCustomerOpenOrdersCount(tenant.id, user.id)
    navigatorBadges = {
      [TENANT_ROUTES.CUSTOMER_ORDERS]: openOrdersCount,
    }
  }

  const screen = (
    <AppScreen
      navigatorBadges={navigatorBadges}
      personType={personType}
      showPrices={showPrices}
      tenant={tenant}
      user={user}
    >
      {children}
    </AppScreen>
  )

  return (
    <TenantProvider
      enabledAttributes={tenant.enabledAttributes.filter(isItemAttributeKey)}
      priceDisplay={tenant.priceDisplay}
      tenantSlug={tenant.slug}
    >
      {canUseCart ? (
        <CartProvider initialServerItems={initialServerItems}>{screen}</CartProvider>
      ) : (
        screen
      )}
    </TenantProvider>
  )
}
