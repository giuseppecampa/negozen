"use client"

import { useEffect, useTransition } from "react"
import { useSonner } from "sonner"

import { Dialog, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Loader } from "@/components/ui/loader"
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
        <div className="bg-overlay fixed inset-0 z-50 flex items-center justify-center">
          <DialogTitle className="sr-only">Loading</DialogTitle>
          <DialogDescription className="sr-only">Loading</DialogDescription>
          <Loader backgroundColor="bg-white" className="size-8" />
        </div>
      )}
    </Dialog>
  )
}
