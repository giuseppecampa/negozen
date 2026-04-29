import { AppScreen } from "@/components/app/app-screen"
import { getUser } from "@/features/access/queries"
import { queryCart } from "@/features/cart/queries"
import { getPersonType, requireTenant } from "@/features/tenants/queries"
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
  const [tenant, user, personType] = await Promise.all([
    requireTenant(),
    getUser(),
    getPersonType(),
  ])

  const canUseCart = !!user && personType !== "OWNER" && personType !== "ADMIN"
  const initialServerItems = canUseCart ? await queryCart(tenant.id, user.id) : []

  const screen = (
    <AppScreen personType={personType} tenant={tenant} user={user}>
      {children}
    </AppScreen>
  )

  return (
    <TenantProvider tenantSlug={tenant.slug}>
      {canUseCart ? (
        <CartProvider initialServerItems={initialServerItems}>{screen}</CartProvider>
      ) : (
        screen
      )}
    </TenantProvider>
  )
}
