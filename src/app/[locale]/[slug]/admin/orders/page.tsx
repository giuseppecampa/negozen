import { Suspense, use } from "react"

import { PageShell } from "@/components/ui/page-shell"
import { OrdersList } from "@/features/orders/components/orders-list"
import { OrdersSkeleton } from "@/features/orders/components/orders-skeleton"
import { ordersSearchParamsCache } from "@/features/orders/parsers"
import { queryOrders } from "@/features/orders/queries"
import { PageProps } from "@/lib/types"

async function OrdersContainer({ searchParams }: PageProps) {
  const parsed = await ordersSearchParamsCache.parse(searchParams)
  const { rows, totalCount, totalPages } = await queryOrders(parsed)
  return <OrdersList rows={rows} totalCount={totalCount} totalPages={totalPages} />
}

export default function (props: PageProps) {
  return (
    <PageShell offset="double-header-footer">
      <Suspense fallback={<OrdersSkeleton />} key={JSON.stringify(use(props.searchParams))}>
        <OrdersContainer {...props} />
      </Suspense>
    </PageShell>
  )
}
