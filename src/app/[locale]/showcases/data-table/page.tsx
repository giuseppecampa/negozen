import { dehydrate, HydrationBoundary } from "@tanstack/react-query"

import getQueryClient from "@/clients/query.client"
import { DataTable } from "@/components/ui/data-table"
import { dataTableSearchParamsCache } from "@/components/ui/data-table.parsers"
import { queryPeople, queryPeopleFiltersOptions } from "@/features/people/queries"
import { PageProps } from "@/lib/types"

import { columns } from "./columns"
import { StatusButton } from "./status-button"

export default async function ({ searchParams }: PageProps) {
  const { filters, pageIndex, pageSize, sorting } =
    await dataTableSearchParamsCache.parse(searchParams)

  const peopleFiltersOptions = await queryPeopleFiltersOptions()
  const people = await queryPeople({
    filters,
    pageIndex,
    pageSize,
    search: "",
    sorting,
  })

  const queryClient = getQueryClient()

  const dataKey = "people"

  await queryClient.prefetchQuery({
    queryFn: () => peopleFiltersOptions,
    queryKey: [dataKey, "filtersOptions"],
  })

  await queryClient.prefetchQuery({
    queryFn: () => people,
    queryKey: [dataKey, { filters, pageIndex, pageSize, sorting }],
  })

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <div className="mx-auto w-7xl max-w-full p-8">
        <DataTable columnPinning={{ left: ["select"] }} columns={columns} dataKey={dataKey} />
        <StatusButton className="mt-8" />
      </div>
    </HydrationBoundary>
  )
}
