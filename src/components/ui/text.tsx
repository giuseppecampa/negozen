import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"
import * as React from "react"

import { cn } from "@/utils/tailwind.utils"

const textVariants = cva("", {
  defaultVariants: {
    align: "left",
    tone: "default",
    variant: "body",
  },
  variants: {
    align: {
      center: "text-center",
      left: "text-left",
      right: "text-right",
    },
    tone: {
      default: "",
      muted: "text-muted-foreground",
    },
    variant: {
      body: "",
      helper: "text-sm",
      info: "text-xs",
      lead: "text-xl font-medium",
    },
  },
})

type TextTag = "p" | "span"

type TextBaseProps = React.ComponentProps<"p"> & VariantProps<typeof textVariants>

type TextProps =
  | ({ as?: TextTag; asChild?: false } & TextBaseProps)
  | ({ as?: never; asChild: true } & TextBaseProps)

function Text({ align, as, asChild = false, className, tone, variant, ...props }: TextProps) {
  const Comp = asChild ? Slot.Root : (as ?? "p")
  return (
    <Comp
      className={cn(textVariants({ align, tone, variant }), className)}
      data-align={align}
      data-slot="text"
      data-tone={tone}
      data-variant={variant}
      {...props}
    />
  )
}

export { Text, textVariants }
