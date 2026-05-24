"use client"

import { useEffect, useTransition } from "react"
import { useSonner } from "sonner"

import { Dialog, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { LoaderOverlay } from "@/components/ui/loader-overlay"
import { registerOverlay } from "@/services/overlay.service"

export default function OverlayProvider() {
  const [isPending, startTransition] = useTransition()
  const { toasts } = useSonner()
  const hasLoadingToast = toasts.some((t) => t.type === "loading")

  const isVisible = isPending && !hasLoadingToast

  useEffect(() => {
    registerOverlay(startTransition)
    return () => registerOverlay(null)
  }, [startTransition])

  return (
    <Dialog open={isVisible}>
      {isVisible && (
        <>
          <DialogTitle className="sr-only">Loading</DialogTitle>
          <DialogDescription className="sr-only">Loading</DialogDescription>
          <LoaderOverlay />
        </>
      )}
    </Dialog>
  )
}
