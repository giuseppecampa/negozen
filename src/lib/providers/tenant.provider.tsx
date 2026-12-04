"use client"

import { createContext, useContext } from "react"

import { ItemAttributeKey } from "@/features/items/constants"
import { TenantPriceDisplay } from "@/generated/prisma/browser"

type TenantContextValue = {
  enabledAttributes: ItemAttributeKey[]
  priceDisplay: TenantPriceDisplay
  slug: string
}

const TenantContext = createContext<null | TenantContextValue>(null)

type TenantProviderProps = {
  children: React.ReactNode
  enabledAttributes: ItemAttributeKey[]
  priceDisplay: TenantPriceDisplay
  tenantSlug: string
}

function TenantProvider({
  children,
  enabledAttributes,
  priceDisplay,
  tenantSlug,
}: TenantProviderProps) {
  return (
    <TenantContext.Provider value={{ enabledAttributes, priceDisplay, slug: tenantSlug }}>
      {children}
    </TenantContext.Provider>
  )
}

function useTenantProvider() {
  const context = useContext(TenantContext)
  if (!context) {
    throw new Error("useTenantProvider must be used within TenantProvider")
  }
  return context
}

export { TenantProvider, useTenantProvider }
