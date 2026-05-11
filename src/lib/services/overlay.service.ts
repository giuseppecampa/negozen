let globalShowOverlay: ((fn: () => void) => void) | null = null

export function registerOverlay(fn: typeof globalShowOverlay) {
  globalShowOverlay = fn
}

export const overlay = {
  run(fn: () => void) {
    if (!globalShowOverlay) {
      throw new Error("OverlayProvider not mounted")
    }
    globalShowOverlay(fn)
  },
}
