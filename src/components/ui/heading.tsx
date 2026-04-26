import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"
import * as React from "react"

import { cn } from "@/utils/tailwind.utils"

const headingVariants = cva("", {
  defaultVariants: {
    align: "left",
    variant: "title",
  },
  variants: {
    align: {
      center: "text-center",
      left: "text-left",
      right: "text-right",
    },
    variant: {
      display: "text-3xl font-semibold md:text-4xl",
      eyebrow: "text-muted-foreground text-xs font-medium uppercase",
      hero: "text-5xl font-medium",
      subtitle: "text-lg leading-none font-semibold",
      title: "md:text-xl text-lg font-medium",
    },
  },
})

type HeadingTag = "h1" | "h2" | "h3" | "h4" | "h5" | "h6"

type HeadingBaseProps = React.ComponentProps<"h2"> & VariantProps<typeof headingVariants>

type HeadingProps =
  | ({ as: HeadingTag; asChild?: false } & HeadingBaseProps)
  | ({ as?: never; asChild: true } & HeadingBaseProps)

function Heading({ align, as, asChild = false, className, variant, ...props }: HeadingProps) {
  const Comp = asChild ? Slot.Root : (as ?? "h2")
  return (
    <Comp
      className={cn(headingVariants({ align, variant }), className)}
      data-align={align}
      data-slot="heading"
      data-variant={variant}
      {...props}
    />
  )
}

export { Heading, headingVariants }
