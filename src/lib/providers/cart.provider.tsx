"use client"

import { useTranslations } from "next-intl"
import {
  createContext,
  useContext,
  useEffect,
  useOptimistic,
  useRef,
  useState,
  useTransition,
} from "react"
import { toast } from "sonner"

import { setCartItemQuantity } from "@/features/cart/actions"
import { MAX_CART_ITEM_QUANTITY } from "@/features/cart/schema"
import { ActionResult } from "@/utils/action.client.utils"

type CartItem = { addedAt: string; available: boolean; itemId: string; quantity: number }

type CartActionResult = ActionResult | { items: CartItem[] }

type OptimisticAction = { itemId: string; quantity: number }

export type CartContextProviderValue = {
  addItem: (itemId: string, quantity?: number) => void
  items: CartItem[]
  pendingItemIds: Set<string>
  setItemQuantity: (itemId: string, quantity: number) => void
  totalQuantity: number
} | null

const CartContext = createContext<CartContextProviderValue>(null)

function extractItems(result: CartActionResult) {
  if ("items" in result) return result.items
  if (result.error) toast.error(result.error)
  return null
}

function reduceOptimistic(state: CartItem[], { itemId, quantity }: OptimisticAction): CartItem[] {
  if (quantity <= 0) {
    return state.filter((i) => i.itemId !== itemId)
  }
  if (state.find((i) => i.itemId === itemId)) {
    return state.map((i) => (i.itemId === itemId ? { ...i, quantity } : i))
  }
  return [...state, { addedAt: new Date().toISOString(), available: true, itemId, quantity }]
}

function CartProvider({
  children,
  initialServerItems,
}: {
  children: React.ReactNode
  initialServerItems: CartItem[]
}) {
  const t = useTranslations()
  const [, startTransition] = useTransition()
  const [pendingItemIds, setPendingItemIds] = useState<Set<string>>(new Set())
  const [serverItems, setServerItems] = useState<CartItem[]>(initialServerItems)
  const [optimisticItems, addOptimistic] = useOptimistic(serverItems, reduceOptimistic)

  const pendingQuantitiesRef = useRef<Map<string, number>>(new Map())

  const totalQuantity = optimisticItems.reduce(
    (acc, i) => (i.available ? acc + i.quantity : acc),
    0
  )

  function markPending(itemId: string, pending: boolean) {
    setPendingItemIds((prev) => {
      const next = new Set(prev)
      if (pending) next.add(itemId)
      else next.delete(itemId)
      return next
    })
  }

  async function flush(itemId: string) {
    const target = pendingQuantitiesRef.current.get(itemId)
    if (target === undefined) return
    const result = await setCartItemQuantity({ itemId, quantity: target })
    if (pendingQuantitiesRef.current.get(itemId) !== target) {
      await flush(itemId)
      return
    }
    pendingQuantitiesRef.current.delete(itemId)
    const items = extractItems(result)
    if (items) setServerItems(items)
  }

  function commitQuantity(itemId: string, quantity: number) {
    const normalized = Math.min(MAX_CART_ITEM_QUANTITY, Math.max(0, Math.floor(quantity)))
    const wasInFlight = pendingQuantitiesRef.current.has(itemId)
    pendingQuantitiesRef.current.set(itemId, normalized)

    if (wasInFlight) {
      startTransition(() => {
        addOptimistic({ itemId, quantity: normalized })
      })
      return
    }

    markPending(itemId, true)

    startTransition(async () => {
      addOptimistic({ itemId, quantity: normalized })
      try {
        await flush(itemId)
      } catch {
        pendingQuantitiesRef.current.delete(itemId)
        toast.error(t("actions.errors.generic"))
      } finally {
        markPending(itemId, false)
      }
    })
  }

  function addItem(itemId: string, quantity = 1) {
    const queued = pendingQuantitiesRef.current.get(itemId)
    const current = queued ?? optimisticItems.find((i) => i.itemId === itemId)?.quantity ?? 0
    commitQuantity(itemId, current + quantity)
  }

  function setItemQuantity(itemId: string, quantity: number) {
    commitQuantity(itemId, quantity)
  }

  useEffect(() => {
    setServerItems(initialServerItems)
  }, [initialServerItems])

  return (
    <CartContext.Provider
      value={{
        addItem,
        items: optimisticItems,
        pendingItemIds,
        setItemQuantity,
        totalQuantity,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

function useCartProvider() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error("useCartProvider must be used within CartProvider")
  }
  return context
}

function useCartProviderOptional() {
  return useContext(CartContext)
}

export { CartProvider, useCartProvider, useCartProviderOptional }
