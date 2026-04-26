"use client"

import { ColumnDef } from "@tanstack/react-table"

import { DataTableSelectingColumn, DataTableSortingColumn } from "@/components/ui/data-table"
import { Person } from "@/features/people/types"

export const columns: ColumnDef<Person>[] = [
  {
    ...DataTableSelectingColumn(),
    enableHiding: false,
  },
  {
    accessorKey: "status",
    enableColumnFilter: true,
    header: "Status",
    size: 150,
  },
  {
    ...DataTableSortingColumn("First Name"),
    accessorKey: "firstName",
    enableColumnFilter: true,
    enableResizing: true,
    size: 150,
  },
  {
    ...DataTableSortingColumn("Last Name"),
    accessorKey: "lastName",
    enableColumnFilter: true,
    enableResizing: true,
    size: 150,
  },
  {
    ...DataTableSortingColumn("Age"),
    accessorKey: "age",
    size: 80,
  },
  {
    ...DataTableSortingColumn("Visits"),
    accessorKey: "visits",
    size: 80,
  },
  {
    ...DataTableSortingColumn("Progress"),
    accessorKey: "progress",
    cell: (ctx) => `${ctx.getValue<number>()}%`,
    size: 100,
  },
]
