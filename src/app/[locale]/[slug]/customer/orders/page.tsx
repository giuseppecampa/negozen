import { Suspense, use } from "react"

import { PageShell } from "@/components/ui/page-shell"
import { CustomerOrdersList } from "@/features/orders/components/customer-orders-list"
import { OrdersFiltersDrawer } from "@/features/orders/components/orders-filters-drawer"
import { OrdersSkeleton } from "@/features/orders/components/orders-skeleton"
import { ordersSearchParamsCache } from "@/features/orders/parsers"
import { queryCustomerOrders } from "@/features/orders/queries"
import { PageProps } from "@/lib/types"

async function CustomerOrdersContainer({ searchParams }: PageProps) {
  const parsed = await ordersSearchParamsCache.parse(searchParams)
  const { rows, totalCount, totalPages } = await queryCustomerOrders(parsed)
  return <CustomerOrdersList rows={rows} totalCount={totalCount} totalPages={totalPages} />
}

export default function (props: PageProps) {
  return (
    <PageShell offset="double-header-footer">
      <OrdersFiltersDrawer />
      <Suspense
        fallback={<OrdersSkeleton variant="customer" />}
        key={JSON.stringify(use(props.searchParams))}
      >
        <CustomerOrdersContainer {...props} />
      </Suspense>
    </PageShell>
  )
}
