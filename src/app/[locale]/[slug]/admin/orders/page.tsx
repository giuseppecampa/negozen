import { dehydrate, HydrationBoundary } from "@tanstack/react-query"
import { getTranslations } from "next-intl/server"

import getQueryClient from "@/clients/query.client"
import { dataTableSearchParamsCache } from "@/components/ui/data-table.parsers"
import { Heading } from "@/components/ui/heading"
import { OrdersDataTable } from "@/features/orders/components/orders-data-table"
import { queryOrders, queryOrdersFiltersOptions } from "@/features/orders/queries"
import { PageProps } from "@/lib/types"

export default async function ({ searchParams }: PageProps) {
  const { filters, pageIndex, pageSize, sorting } =
    await dataTableSearchParamsCache.parse(searchParams)

  const [t, ordersFiltersOptions, orders] = await Promise.all([
    getTranslations("pages.AdminOrders"),
    queryOrdersFiltersOptions(),
    queryOrders({ filters, pageIndex, pageSize, sorting }),
  ])

  const queryClient = getQueryClient()
  const dataKey = "orders"

  await Promise.all([
    queryClient.prefetchQuery({
      queryFn: () => ordersFiltersOptions,
      queryKey: [dataKey, "filtersOptions"],
    }),
    queryClient.prefetchQuery({
      queryFn: () => orders,
      queryKey: [dataKey, { filters, pageIndex, pageSize, sorting }],
    }),
  ])

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <div className="mx-auto flex w-7xl max-w-full flex-col gap-4 p-4">
        <Heading as="h1">{t("title")}</Heading>
        <OrdersDataTable dataKey={dataKey} />
      </div>
    </HydrationBoundary>
  )
}
