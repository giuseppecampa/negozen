import type { OrderForPdf, Translator } from "@/features/orders/pdf"

let logoPromise: null | Promise<Uint8Array> = null

function fetchLogo(): Promise<Uint8Array> {
  if (!logoPromise) {
    logoPromise = fetch("/negozen.png")
      .then((r) => r.arrayBuffer())
      .then((b) => new Uint8Array(b))
      .catch((error) => {
        logoPromise = null
        throw error
      })
  }
  return logoPromise
}

export function openOrderPdf({
  customerName,
  order,
  t,
  tBreakdown,
  tStatus,
}: {
  customerName: string
  order: OrderForPdf
  t: Translator
  tBreakdown: Translator
  tStatus: Translator
}): Promise<void> {
  const newTab = window.open("", "_blank")
  return (async () => {
    try {
      const [{ renderOrderPdf }, logo] = await Promise.all([
        import("@/features/orders/pdf"),
        fetchLogo(),
      ])
      const bytes = renderOrderPdf({ customerName, logo, order, t, tBreakdown, tStatus })
      const blob = new Blob([new Uint8Array(bytes)], { type: "application/pdf" })
      const url = URL.createObjectURL(blob)
      if (newTab) {
        newTab.location.href = url
        newTab.addEventListener("beforeunload", () => URL.revokeObjectURL(url))
      } else {
        window.location.href = url
      }
    } catch (error) {
      newTab?.close()
      throw error
    }
  })()
}
