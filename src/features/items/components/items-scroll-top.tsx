"use client"

import { useQueryStates } from "nuqs"
import { useEffect, useRef } from "react"

import { itemsParsers } from "@/features/items/parsers"

function ItemsScrollTop() {
  const [{ filters, pageIndex, q, sorting }] = useQueryStates(itemsParsers)
  const isFirstRender = useRef(true)
  const key = JSON.stringify({ filters, pageIndex, q, sorting })

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
    } else {
      window.scrollTo({ behavior: "smooth", top: 0 })
    }
  }, [key])

  return null
}

export { ItemsScrollTop }
