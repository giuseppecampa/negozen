"use client"

import * as React from "react"

import { cn } from "@/utils/tailwind.utils"

function Table({ className, ...props }: React.ComponentProps<"table">) {
  return (
    <div className="relative w-full" data-slot="table-container">
      <table
        className={cn("layout-fixed min-w-full caption-bottom text-sm", className)}
        data-slot="table"
        {...props}
      />
    </div>
  )
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return <thead className={cn("[&_tr]:border-b", className)} data-slot="table-header" {...props} />
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody
      className={cn("[&_tr:last-child]:border-0", className)}
      data-slot="table-body"
      {...props}
    />
  )
}

function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      className={cn("bg-muted/50 border-t font-medium [&>tr]:last:border-b-0", className)}
      data-slot="table-footer"
      {...props}
    />
  )
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      className={cn(
        "hover:bg-muted/50 data-[state=selected]:bg-muted border-b transition-colors",
        className
      )}
      data-slot="table-row"
      {...props}
    />
  )
}

function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      className={cn(
        "text-foreground h-table-row relative border-x px-2 text-left align-middle font-medium whitespace-nowrap first:border-l-0 last:border-r-0",
        className
      )}
      data-slot="table-head"
      {...props}
    />
  )
}

function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return (
    <td
      className={cn(
        "h-table-row max-w-0 min-w-0 overflow-hidden px-2 align-middle text-ellipsis whitespace-nowrap",
        className
      )}
      data-slot="table-cell"
      {...props}
    />
  )
}

function TableCaption({ className, ...props }: React.ComponentProps<"caption">) {
  return (
    <caption
      className={cn("text-muted-foreground mt-4 text-sm", className)}
      data-slot="table-caption"
      {...props}
    />
  )
}

function TableResizer({
  className,
  isResizing,
  ...props
}: { isResizing: boolean } & React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "bg-border absolute top-0 right-0 h-full w-1 cursor-col-resize touch-none opacity-0 select-none hover:opacity-100",
        { "bg-primary opacity-100": isResizing },
        className
      )}
      role="button"
      tabIndex={0}
      {...props}
    />
  )
}

export {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableResizer,
  TableRow,
}
