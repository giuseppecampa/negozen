import { dehydrate, HydrationBoundary } from "@tanstack/react-query"
import { Suspense, use } from "react"

import getQueryClient from "@/clients/query.client"
import { PageShell } from "@/components/ui/page-shell"
import { TAGS } from "@/constants/tag.constants"
import { requireTenantAdmin } from "@/features/access/dal"
import { OrdersFiltersDrawer } from "@/features/orders/components/orders-filters-drawer"
import { OrdersList } from "@/features/orders/components/orders-list"
import { OrdersSkeleton } from "@/features/orders/components/orders-skeleton"
import { ordersSearchParamsCache } from "@/features/orders/parsers"
import { queryOrders, queryOrderSuggestions } from "@/features/orders/queries"
import { PageProps } from "@/lib/types"

async function OrdersContainer({ searchParams }: PageProps) {
  const parsed = await ordersSearchParamsCache.parse(searchParams)
  const { rows, totalCount, totalPages } = await queryOrders(parsed)
  return <OrdersList rows={rows} totalCount={totalCount} totalPages={totalPages} />
}

async function PrefetchOrderSuggestions() {
  const { tenant } = await requireTenantAdmin()
  const suggestions = await queryOrderSuggestions()
  const queryClient = getQueryClient()
  await queryClient.prefetchQuery({
    queryFn: () => Promise.resolve(suggestions),
    queryKey: [TAGS.TENANT_ORDER_SUGGESTIONS(tenant.id)],
  })
  return <HydrationBoundary state={dehydrate(queryClient)} />
}

export default function (props: PageProps) {
  return (
    <PageShell offset="double-header-footer">
      <OrdersFiltersDrawer />
      <Suspense fallback={<OrdersSkeleton />} key={JSON.stringify(use(props.searchParams))}>
        <OrdersContainer {...props} />
      </Suspense>
      <Suspense fallback={null}>
        <PrefetchOrderSuggestions />
      </Suspense>
    </PageShell>
  )
}
