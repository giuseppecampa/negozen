import { useEffect } from "react"

function useScrollRestoration(key: string) {
  useEffect(() => {
    const saved = sessionStorage.getItem(key)
    if (!saved) return
    sessionStorage.removeItem(key)
    requestAnimationFrame(() => window.scrollTo({ top: Number(saved) }))
  }, [key])

  return () => sessionStorage.setItem(key, String(window.scrollY))
}

export { useScrollRestoration }
