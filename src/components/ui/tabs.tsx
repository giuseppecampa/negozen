"use client"

import { motion, type Transition } from "framer-motion"
import { Tabs as TabsPrimitive } from "radix-ui"
import * as React from "react"

import { cn } from "@/utils/tailwind.utils"

const TRANSITION: Transition = { duration: 0.25, ease: [0.4, 0, 0.2, 1] }

type TabsContextValue = {
  activeValue: string | undefined
  layoutId: string
}

const TabsContext = React.createContext<TabsContextValue | null>(null)

function Tabs({
  className,
  defaultValue,
  onValueChange,
  value,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) {
  const layoutId = React.useId()
  const [internalValue, setInternalValue] = React.useState<string | undefined>(
    typeof defaultValue === "string" ? defaultValue : undefined
  )
  const activeValue = value ?? internalValue

  function handleValueChange(next: string) {
    if (value === undefined) setInternalValue(next)
    onValueChange?.(next)
  }

  return (
    <TabsContext.Provider value={{ activeValue, layoutId }}>
      <TabsPrimitive.Root
        className={cn("flex flex-col gap-2", className)}
        data-slot="tabs"
        defaultValue={defaultValue}
        onValueChange={handleValueChange}
        value={activeValue}
        {...props}
      />
    </TabsContext.Provider>
  )
}

function TabsList({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.List>) {
  return (
    <TabsPrimitive.List
      className={cn(
        "bg-muted border-primary/20 text-muted-foreground inline-flex h-9 w-fit items-center justify-center rounded-lg border p-0.5",
        className
      )}
      data-slot="tabs-list"
      {...props}
    />
  )
}

function TabsTrigger({
  children,
  className,
  value,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  const ctx = React.useContext(TabsContext)
  const isActive = ctx?.activeValue === value

  return (
    <TabsPrimitive.Trigger
      className={cn(
        "data-[state=active]:text-primary-foreground focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:outline-ring text-muted-foreground relative inline-flex h-[calc(100%-1px)] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-sm border border-transparent px-2 py-1 text-sm font-medium whitespace-nowrap transition-colors focus-visible:ring-[3px] focus-visible:outline-1 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      data-slot="tabs-trigger"
      value={value}
      {...props}
    >
      {isActive && (
        <motion.span
          className="bg-primary absolute inset-0 rounded-sm shadow-sm"
          layoutId={ctx.layoutId}
          transition={TRANSITION}
        />
      )}
      <span className="relative z-10">{children}</span>
    </TabsPrimitive.Trigger>
  )
}

function TabsContent({
  children,
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content asChild data-slot="tabs-content" {...props}>
      <motion.div
        animate={{ opacity: 1, y: 0 }}
        className={cn("flex-1 outline-none", className)}
        initial={{ opacity: 0, y: 6 }}
        transition={TRANSITION}
      >
        {children}
      </motion.div>
    </TabsPrimitive.Content>
  )
}

export { Tabs, TabsContent, TabsList, TabsTrigger }
