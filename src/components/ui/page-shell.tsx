import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"
import * as React from "react"

import { cn } from "@/utils/tailwind.utils"

const pageShellVariants = cva("animate-in fade-in flex flex-col duration-300", {
  defaultVariants: {
    centered: false,
    offset: "none",
  },
  variants: {
    centered: {
      false: "",
      true: "items-center justify-center",
    },
    offset: {
      "double-header-footer": "min-h-[calc(100dvh-2*var(--header-height)-var(--footer-height))]",
      header: "min-h-[calc(100dvh-var(--header-height))]",
      "header-footer": "min-h-[calc(100dvh-var(--header-height)-var(--footer-height))]",
      none: "min-h-svh",
      "triple-header-footer": "min-h-[calc(100dvh-3*var(--header-height)-var(--footer-height))]",
    },
  },
})

type PageShellProps = { asChild?: boolean } & React.ComponentProps<"div"> &
  VariantProps<typeof pageShellVariants>

function PageShell({ asChild = false, centered, className, offset, ...props }: PageShellProps) {
  const Comp = asChild ? Slot.Root : "div"
  return (
    <Comp
      className={cn(pageShellVariants({ centered, offset }), className)}
      data-slot="page-shell"
      {...props}
    />
  )
}

export { PageShell, pageShellVariants }
