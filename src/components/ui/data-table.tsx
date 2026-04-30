"use client"

import {
  ColumnDef,
  ColumnPinningState,
  ColumnResizeMode,
  ColumnSizingState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  Column as TanstackColumn,
  Row as TanstackRow,
  Table as TanstackTable,
  useReactTable,
  VisibilityState,
} from "@tanstack/react-table"
import {
  ArrowUp,
  ChevronFirst,
  ChevronLast,
  ChevronLeft,
  ChevronRight,
  Ellipsis,
  ListFilter,
  X,
} from "lucide-react"
import { useTranslations } from "next-intl"
import { useQueryStates } from "nuqs"
import { useState } from "react"

import { InputSelect } from "@/components/input/input-select"
import { InputOption } from "@/components/input/types"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { DataTableFilters, dataTableParsers } from "@/components/ui/data-table.parsers"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Loader } from "@/components/ui/loader"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableResizer,
  TableRow,
} from "@/components/ui/table"
import useQueryData from "@/hooks/use-query-data"
import { isValorized } from "@/utils/basic.utils"
import { safeArray } from "@/utils/safety.utils"
import { cn } from "@/utils/tailwind.utils"

type TDataWithId = { id: string }

type Response<TData extends TDataWithId> = {
  rows: TData[]
  totalPages: number
}

type DataTableProps<TData, TValue> = {
  columnPinning?: ColumnPinningState
  columns: ColumnDef<TData, TValue>[]
  dataKey: string
}

function getColumnLabel<TData>(column: TanstackColumn<TData, unknown>): string {
  const header = column.columnDef.header
  if (typeof header === "string") return header
  return column.id
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (s) => s.toUpperCase())
    .trim()
}

function getPinningStyle<TData>(column: TanstackColumn<TData, unknown>) {
  const isPinned = column.getIsPinned()
  return {
    backgroundColor: isPinned ? "var(--background)" : undefined,
    left: isPinned === "left" ? `${column.getStart("left") - 1}px` : undefined,
    position: (isPinned ? "sticky" : "relative") as React.CSSProperties["position"],
    right: isPinned === "right" ? `${column.getAfter("right") + 1}px` : undefined,
    zIndex: isPinned ? 1 : 0,
  }
}

function DataTable<TData extends TDataWithId, TValue>({
  columnPinning: defaultColumnPinning = { left: [], right: [] },
  columns,
  dataKey,
}: DataTableProps<TData, TValue>) {
  const t = useTranslations("components.Table")

  const [{ filters, pageIndex, pageSize, rowSelection, sorting }, setSearchParams] =
    useQueryStates(dataTableParsers)

  const [columnPinning, setColumnPinning] = useState<ColumnPinningState>(defaultColumnPinning)
  const [columnResizeMode] = useState<ColumnResizeMode>("onChange")
  const [columnSizing, setColumnSizing] = useState<ColumnSizingState>({})
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})

  const { data: allFiltersOptions = {} } = useQueryData<Record<string, InputOption[]>>([
    dataKey,
    "filtersOptions",
  ])

  const { data = { rows: [], totalPages: 0 }, isDataFetching } = useQueryData<Response<TData>>([
    dataKey,
    { filters, pageIndex, pageSize, sorting },
  ])

  const table = useReactTable({
    columnResizeMode,
    columns,
    data: data.rows,
    defaultColumn: {
      cell: (ctx) => {
        const value = ctx.getValue()
        return isValorized(value) && value !== "" ? String(value) : "-"
      },
      enableColumnFilter: false,
      enableResizing: false,
      enableSorting: false,
    },
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getRowId: (row) => String(row.id),
    manualFiltering: true,
    manualPagination: true,
    manualSorting: true,
    onColumnFiltersChange: (updater) => {
      setSearchParams((previous) => ({
        ...previous,
        filters: (typeof updater === "function"
          ? updater(previous.filters)
          : updater) as DataTableFilters,
        pageIndex: 0,
      }))
    },
    onColumnPinningChange: setColumnPinning,
    onColumnSizingChange: setColumnSizing,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: (updater) => {
      setSearchParams((previous) => ({
        ...previous,
        ...(typeof updater === "function" ? updater({ pageIndex, pageSize }) : updater),
      }))
    },
    onRowSelectionChange: (updater) => {
      setSearchParams((previous) => ({
        ...previous,
        rowSelection: typeof updater === "function" ? updater(rowSelection) : updater,
      }))
    },
    onSortingChange: (updater) => {
      setSearchParams((previous) => ({
        ...previous,
        pageIndex: 0,
        sorting: typeof updater === "function" ? updater(sorting) : updater,
      }))
    },
    pageCount: data.totalPages,
    state: {
      columnFilters: filters,
      columnPinning,
      columnSizing,
      columnVisibility,
      pagination: { pageIndex, pageSize },
      rowSelection,
      sorting,
    },
  })

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <Button
            className="rounded-full"
            disabled={filters.every((filter) => filter.value.length === 0)}
            onClick={() => table.resetColumnFilters()}
            size="icon-xs"
            variant="outline"
          >
            <X className="size-3.5" />
          </Button>
          <ScrollArea className="min-w-0 flex-1">
            <div className="flex w-max items-center gap-2">
              {filters.map((filter) =>
                filter.value.map((val) => (
                  <Badge className="shrink-0 pr-1.5" key={filter.id + val} variant="outline">
                    {allFiltersOptions[filter.id].find(({ value }) => value === val)?.label ?? val}
                    <Button
                      onClick={() =>
                        table.setColumnFilters((filter) =>
                          filter
                            .map((f) => ({
                              ...f,
                              value: (f.value as string[]).filter((v: string) => v !== val),
                            }))
                            .filter((f) => f.value.length > 0)
                        )
                      }
                      size="icon-2xs"
                      variant="ghost"
                    >
                      <X />
                    </Button>
                  </Badge>
                ))
              )}
            </div>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </div>
        <div className="shrink-0">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="icon-xs" variant="outline">
                <Ellipsis />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {table
                .getAllColumns()
                .filter((column) => column.getCanHide())
                .map((column) => (
                  <DropdownMenuCheckboxItem
                    checked={column.getIsVisible()}
                    className="capitalize"
                    key={column.id}
                    onCheckedChange={(value) => column.toggleVisibility(!!value)}
                  >
                    {getColumnLabel(column)}
                  </DropdownMenuCheckboxItem>
                ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <div className="border-border border">
        <ScrollArea style={{ minHeight: `calc(1px + var(--height-table-row) * ${pageSize + 1})` }}>
          <Table style={{ width: table.getTotalSize() }}>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => {
                    const allFilterOptions = allFiltersOptions[header.column.id]
                    const value = safeArray(header.column.getFilterValue() as string[])
                    return (
                      <TableHead
                        key={header.id}
                        style={{ width: header.getSize(), ...getPinningStyle(header.column) }}
                      >
                        <div className="flex items-center gap-2">
                          {header.column.getCanFilter() && allFilterOptions.length > 0 && (
                            <InputSelect
                              className="flex h-7 w-fit items-center justify-center"
                              errors={null}
                              isMultiple
                              onChangeValue={(value) =>
                                header.column.setFilterValue((value as string[]).sort())
                              }
                              options={allFilterOptions}
                              Trigger={
                                <Button
                                  className="relative -mt-1"
                                  size="icon-xs"
                                  variant="ghostHighlighted"
                                >
                                  <ListFilter className="size-3.75" />
                                  {value.length > 0 && (
                                    <div className="bg-destructive absolute top-1 -right-1 size-2 rounded-full" />
                                  )}
                                </Button>
                              }
                              value={value}
                            />
                          )}
                          {header.isPlaceholder
                            ? null
                            : flexRender(header.column.columnDef.header, header.getContext())}
                          {header.column.getCanResize() && (
                            <TableResizer
                              isResizing={header.column.getIsResizing()}
                              onMouseDown={header.getResizeHandler()}
                              onTouchStart={header.getResizeHandler()}
                            />
                          )}
                        </div>
                      </TableHead>
                    )
                  })}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {isDataFetching ? (
                Array.from({ length: pageSize }).map((_, index) => (
                  <TableRow key={`pending-${index}`}>
                    {table.getHeaderGroups()[0].headers.map((header) => (
                      <TableCell key={header.id} style={{ width: header.getSize() }}>
                        {header.id !== "select" && <Skeleton className="h-[60%] w-full rounded" />}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : table.getRowModel().rows.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id}>
                    {row.getVisibleCells().map((cell) => (
                      <TableCell
                        data-state={row.getIsSelected() && "selected"}
                        key={cell.id}
                        style={{ width: cell.column.getSize(), ...getPinningStyle(cell.column) }}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell className="h-24 text-center" colSpan={columns.length}>
                    {t("noResults")}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </div>
      <div className="flex flex-col items-end justify-between gap-4 sm:flex-row sm:items-center">
        <span className="text-muted-foreground text-sm">
          {table.getAllColumns().some((col) => col.id === "select") &&
            t("rowSelection", { count: Object.values(rowSelection).filter(Boolean).length })}
        </span>
        <div className="flex items-center justify-end space-x-2">
          <div className="pr-2">
            {isDataFetching ? (
              <Loader />
            ) : (
              <span className="text-muted-foreground text-sm whitespace-nowrap">
                {t("pagination", { pageIndex: pageIndex + 1, totalPages: data.totalPages })}
              </span>
            )}
          </div>
          <Button
            disabled={!table.getCanPreviousPage()}
            onClick={() => table.firstPage()}
            size="icon"
            variant="outline"
          >
            <ChevronFirst />
          </Button>
          <Button
            disabled={!table.getCanPreviousPage()}
            onClick={() => table.previousPage()}
            size="icon"
            variant="outline"
          >
            <ChevronLeft />
          </Button>
          <Button
            disabled={!table.getCanNextPage()}
            onClick={() => table.nextPage()}
            size="icon"
            variant="outline"
          >
            <ChevronRight />
          </Button>
          <Button
            disabled={!table.getCanNextPage()}
            onClick={() => table.lastPage()}
            size="icon"
            variant="outline"
          >
            <ChevronLast />
          </Button>
        </div>
      </div>
    </div>
  )
}

function DataTableSelectingColumn<TData extends TDataWithId>() {
  const t = useTranslations("components.Table")
  return {
    cell: ({ row }: { row: TanstackRow<TData> }) => {
      return (
        <Checkbox
          aria-label={t("selectRow")}
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
        />
      )
    },
    header: ({ table }: { table: TanstackTable<TData> }) => {
      return (
        <Checkbox
          aria-label={t("selectAll")}
          checked={table.getIsAllPageRowsSelected()}
          onCheckedChange={(value) => {
            if (value) {
              table.toggleAllPageRowsSelected(true)
            } else {
              table.resetRowSelection()
            }
          }}
        />
      )
    },
    id: "select",
    maxSize: 36,
    minSize: 36,
    size: 36,
  }
}

function DataTableSortingColumn<TData extends TDataWithId>(label: string) {
  return {
    enableSorting: true,
    header: ({ column }: { column: TanstackColumn<TData> }) => (
      <Button onClick={column.getToggleSortingHandler()} size="bare" variant="ghostHighlighted">
        {label}
        {
          <ArrowUp
            className={cn("size-4 transition duration-200", {
              "rotate-180": column.getIsSorted() === "desc",
              "scale-0": !column.getIsSorted(),
            })}
          />
        }
      </Button>
    ),
  }
}

export { DataTable, DataTableSelectingColumn, DataTableSortingColumn }
