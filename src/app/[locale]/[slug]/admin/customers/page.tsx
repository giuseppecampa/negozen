import { dehydrate, HydrationBoundary } from "@tanstack/react-query"

import getQueryClient from "@/clients/query.client"
import { DataTable } from "@/components/ui/data-table"
import { dataTableSearchParamsCache } from "@/components/ui/data-table.parsers"
import { Heading } from "@/components/ui/heading"
import { queryCustomers, queryCustomersFiltersOptions } from "@/features/customers/queries"
import { PageProps } from "@/lib/types"

import { columns } from "./columns"

export default async function ({ searchParams }: PageProps) {
  const { filters, pageIndex, pageSize, sorting } =
    await dataTableSearchParamsCache.parse(searchParams)

  const [customersFiltersOptions, customers] = await Promise.all([
    queryCustomersFiltersOptions(),
    queryCustomers({ filters, pageIndex, pageSize, sorting }),
  ])

  const queryClient = getQueryClient()
  const dataKey = "customers"

  await Promise.all([
    queryClient.prefetchQuery({
      queryFn: () => customersFiltersOptions,
      queryKey: [dataKey, "filtersOptions"],
    }),
    queryClient.prefetchQuery({
      queryFn: () => customers,
      queryKey: [dataKey, { filters, pageIndex, pageSize, sorting }],
    }),
  ])

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <div className="mx-auto flex w-7xl max-w-full flex-col gap-4 p-4">
        <Heading as="h1">{"I tuoi clienti"}</Heading>
        <DataTable columnPinning={{ left: ["select"] }} columns={columns} dataKey={dataKey} />
      </div>
    </HydrationBoundary>
  )
}
