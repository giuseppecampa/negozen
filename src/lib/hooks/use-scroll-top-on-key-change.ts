import { useEffect, useRef } from "react"

function useScrollTopOnKeyChange(key: string) {
  const isFirstRender = useRef(true)

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
    } else {
      window.scrollTo({ behavior: "smooth", top: 0 })
    }
  }, [key])
}

export { useScrollTopOnKeyChange }
