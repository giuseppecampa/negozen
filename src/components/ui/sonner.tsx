"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps, useSonner } from "sonner"
import { useMediaQuery } from "usehooks-ts"

function Toaster({ ...props }: ToasterProps) {
  const { theme = "system" } = useTheme()
  const { toasts } = useSonner()
  const isMobile = useMediaQuery("(max-width: 767px)", { initializeWithValue: false })
  const hasLoadingToast = toasts.some((t) => t.type === "loading")
  return (
    <>
      {hasLoadingToast && (
        <div
          aria-hidden="true"
          className="bg-overlay pointer-events-auto fixed inset-0 z-9999 cursor-wait"
        />
      )}
      <Sonner
        className="toaster group"
        closeButton
        position={isMobile ? "top-center" : "bottom-right"}
        theme={theme as ToasterProps["theme"]}
        toastOptions={{
          classNames: {
            closeButton: "bg-transparent! ml-auto! mt-3.5! border-none! absolute! top-1! right-1!",
            description: "text-popover-foreground pr-8!",
            error: "text-destructive! pr-8!",
            info: "text-highlighted! pr-8!",
            success: "text-success! pr-8!",
            toast: "glass rounded-xl! text-popover-foreground border border-border!",
          },
        }}
        {...props}
      />
    </>
  )
}

export { Toaster }
