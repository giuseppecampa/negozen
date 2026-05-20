"use client"

import { createContext, useContext } from "react"

import { ItemOptionalAttributeKey } from "@/features/items/constants"

type TenantContextValue = {
  enabledAttributes: ItemOptionalAttributeKey[]
  slug: string
}

const TenantContext = createContext<null | TenantContextValue>(null)

function TenantProvider({
  children,
  enabledAttributes,
  tenantSlug,
}: {
  children: React.ReactNode
  enabledAttributes: ItemOptionalAttributeKey[]
  tenantSlug: string
}) {
  return (
    <TenantContext.Provider value={{ enabledAttributes, slug: tenantSlug }}>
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
