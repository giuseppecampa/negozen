import { AppScreen } from "@/components/app/app-screen"
import { getUser } from "@/features/access/queries"
import { queryCart } from "@/features/cart/queries"
import { getPersonType, requireTenant } from "@/features/tenants/queries"
import { LayoutProps } from "@/lib/types"
import { CartProvider } from "@/providers/cart.provider"
import { TenantProvider } from "@/providers/tenant.provider"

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
