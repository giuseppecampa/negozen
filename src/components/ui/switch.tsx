"use client"

import * as SwitchPrimitive from "@radix-ui/react-switch"
import { cva, type VariantProps } from "class-variance-authority"
import * as React from "react"

import { cn } from "@/utils/tailwind.utils"

const switchVariants = cva(
  "peer data-[state=checked]:bg-primary data-[state=unchecked]:bg-primary/50 focus-visible:border-ring focus-visible:ring-ring/50 dark:data-[state=unchecked]:bg-input/80 inline-flex shrink-0 cursor-pointer items-center rounded-full border border-transparent shadow-xs transition-all outline-none focus-visible:ring-[3px] disabled:cursor-default disabled:opacity-50",
  {
    defaultVariants: {
      size: "default",
    },
    variants: {
      size: {
        default: "h-[1.15rem] w-8",
        lg: "h-7 w-12 p-0.5",
        md: "h-6 w-10 p-0.25",
        sm: "h-3.5 w-6",
      },
    },
  }
)

const switchThumbVariants = cva(
  "bg-background dark:data-[state=unchecked]:bg-foreground dark:data-[state=checked]:bg-primary-foreground pointer-events-none block rounded-full ring-0 transition-transform data-[state=unchecked]:translate-x-0",
  {
    defaultVariants: {
      size: "default",
    },
    variants: {
      size: {
        default: "size-4 data-[state=checked]:translate-x-[calc(100%-2px)]",
        lg: "size-6 data-[state=checked]:translate-x-5",
        md: "size-5 data-[state=checked]:translate-x-[calc(100%-4.5px)]",
        sm: "size-3 data-[state=checked]:translate-x-[calc(100%-2px)]",
      },
    },
  }
)

function Switch({
  className,
  size = "default",
  ...props
}: React.ComponentProps<typeof SwitchPrimitive.Root> & VariantProps<typeof switchVariants>) {
  return (
    <SwitchPrimitive.Root
      className={cn(switchVariants({ className, size }))}
      data-size={size}
      data-slot="switch"
      {...props}
    >
      <SwitchPrimitive.Thumb
        className={cn(switchThumbVariants({ size }))}
        data-slot="switch-thumb"
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch, switchVariants }
