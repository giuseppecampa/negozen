"use client"

import { createContext, useContext } from "react"

const TenantContext = createContext<string>("")

function TenantProvider({
  children,
  tenantSlug,
}: {
  children: React.ReactNode
  tenantSlug: string
}) {
  return <TenantContext.Provider value={tenantSlug}>{children}</TenantContext.Provider>
}

function useTenantProvider() {
  const context = useContext(TenantContext)
  if (!context) {
    throw new Error("useTenantProvider must be used within TenantProvider")
  }
  return context
}

export { TenantProvider, useTenantProvider }
