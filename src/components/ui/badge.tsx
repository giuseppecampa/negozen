import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"
import * as React from "react"

import { cn } from "@/utils/tailwind.utils"

const badgeVariants = cva(
  "inline-flex items-center justify-center rounded-full border border-transparent font-medium w-fit whitespace-nowrap shrink-0 [&>svg]:size-3 gap-1 [&>svg]:pointer-events-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive transition-[color,box-shadow] overflow-hidden",
  {
    defaultVariants: {
      size: "default",
      variant: "default",
    },
    variants: {
      size: {
        default: "px-2 py-0.5 text-xs",
        md: "px-3 py-0.5 text-base",
        sm: "px-2.5 py-0.5 text-sm",
      },
      variant: {
        default:
          "bg-primary/10 text-primary border-primary/30 [a&]:hover:bg-primary/15 focus-visible:ring-primary/20 dark:bg-primary/15 dark:focus-visible:ring-primary/40",
        destructive:
          "bg-destructive/10 text-destructive border-destructive/30 [a&]:hover:bg-destructive/15 focus-visible:ring-destructive/20 dark:bg-destructive/15 dark:focus-visible:ring-destructive/40",
        ghost: "[a&]:hover:bg-accent [a&]:hover:text-accent-foreground",
        glass:
          "bg-white/60 text-foreground border-white/80 ring-1 ring-highlighted/15 shadow-sm shadow-highlighted/10 backdrop-blur-md [a&]:hover:bg-white/80 [a&]:hover:shadow-md [a&]:hover:shadow-highlighted/20 focus-visible:ring-highlighted/20 dark:bg-white/5 dark:border-white/10 dark:[a&]:hover:bg-white/10 dark:focus-visible:ring-highlighted/40",
        highlighted:
          "bg-highlighted/10 text-highlighted border-highlighted/30 [a&]:hover:bg-highlighted/15 focus-visible:ring-highlighted/20 dark:bg-highlighted/15 dark:focus-visible:ring-highlighted/40",
        link: "text-primary underline-offset-4 [a&]:hover:underline",
        outline:
          "bg-background dark:bg-input/30 border-border text-foreground [a&]:hover:bg-accent [a&]:hover:text-accent-foreground",
        secondary: "bg-secondary text-secondary-foreground [a&]:hover:bg-secondary/90",
        success:
          "bg-success/10 text-success border-success/30 [a&]:hover:bg-success/15 focus-visible:ring-success/20 dark:bg-success/15 dark:focus-visible:ring-success/40",
        warning:
          "bg-warning/25 text-[oklch(0.55_0.17_94.78)] border-[oklch(0.55_0.17_94.78)]/30 [a&]:hover:bg-warning/15 focus-visible:ring-warning/20 dark:bg-warning/15 dark:text-warning dark:border-warning/30 dark:focus-visible:ring-warning/40",
      },
    },
  }
)

function Badge({
  asChild = false,
  className,
  size = "default",
  variant = "default",
  ...props
}: { asChild?: boolean } & React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  const Comp = asChild ? Slot.Root : "span"

  return (
    <Comp
      className={cn(badgeVariants({ size, variant }), className)}
      data-slot="badge"
      data-variant={variant}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
