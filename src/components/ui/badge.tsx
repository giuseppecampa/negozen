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
        sm: "px-2.5 py-0.5 text-sm",
      },
      variant: {
        default: "bg-primary text-primary-foreground [a&]:hover:bg-primary/90",
        destructive:
          "bg-destructive text-destructive-foreground [a&]:hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60",
        ghost: "[a&]:hover:bg-accent [a&]:hover:text-accent-foreground",
        highlighted:
          "bg-highlighted text-highlighted-foreground [a&]:hover:bg-highlighted/90 focus-visible:ring-highlighted/20 dark:focus-visible:ring-highlighted/40 dark:bg-highlighted/60",
        link: "text-primary underline-offset-4 [a&]:hover:underline",
        outline:
          "bg-background dark:bg-input/30 border-border text-foreground [a&]:hover:bg-accent [a&]:hover:text-accent-foreground",
        secondary: "bg-secondary text-secondary-foreground [a&]:hover:bg-secondary/90",
        success:
          "bg-success text-success-foreground [a&]:hover:bg-success/90 focus-visible:ring-success/20 dark:focus-visible:ring-success/40 dark:bg-success/60",
        warning:
          "bg-warning text-warning-foreground [a&]:hover:bg-warning/90 focus-visible:ring-warning/20 dark:focus-visible:ring-warning/40",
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
