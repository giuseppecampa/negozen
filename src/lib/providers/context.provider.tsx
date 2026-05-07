"use client"

import { createContext, useContext, useState } from "react"

type ContextProviderValue = {
  areItemsFiltersOpen: boolean
  areOrdersFiltersOpen: boolean
  setAreItemsFiltersOpen: React.Dispatch<React.SetStateAction<boolean>>
  setAreOrdersFiltersOpen: React.Dispatch<React.SetStateAction<boolean>>
} | null

const Context = createContext<ContextProviderValue>(null)

function ContextProvider({ children }: { children: React.ReactNode }) {
  const [areItemsFiltersOpen, setAreItemsFiltersOpen] = useState(false)
  const [areOrdersFiltersOpen, setAreOrdersFiltersOpen] = useState(false)
  return (
    <Context.Provider
      value={{
        areItemsFiltersOpen,
        areOrdersFiltersOpen,
        setAreItemsFiltersOpen,
        setAreOrdersFiltersOpen,
      }}
    >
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
