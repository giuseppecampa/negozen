"use client"

import { createContext, useContext, useState } from "react"

type ContextProviderValue = {
  areItemsFiltersOpen: boolean
  setAreItemsFiltersOpen: React.Dispatch<React.SetStateAction<boolean>>
} | null

const Context = createContext<ContextProviderValue>(null)

function ContextProvider({ children }: { children: React.ReactNode }) {
  const [areItemsFiltersOpen, setAreItemsFiltersOpen] = useState(false)
  return (
    <Context.Provider value={{ areItemsFiltersOpen, setAreItemsFiltersOpen }}>
      {children}
    </Context.Provider>
  )
}

function useContextProvider() {
  const context = useContext(Context)
  if (!context) {
    throw new Error("useContextProvider must be used within ContextProvider")
  }
  return context
}

export { ContextProvider, useContextProvider }
