import { Suspense, use } from "react"

import { PageShell } from "@/components/ui/page-shell"
import { requireTenantCustomer } from "@/features/access/dal"
import { CustomerOrdersList } from "@/features/orders/components/customer-orders-list"
import { OrdersSkeleton } from "@/features/orders/components/orders-skeleton"
import { ordersSearchParamsCache } from "@/features/orders/parsers"
import { queryCustomerOrders } from "@/features/orders/queries"
import { PageProps } from "@/lib/types"
import { getUserDisplayName } from "@/utils/user.utils"

async function CustomerOrdersContainer({ searchParams }: PageProps) {
  const [parsed, { user }] = await Promise.all([
    ordersSearchParamsCache.parse(searchParams),
    requireTenantCustomer(),
  ])
  const { rows, totalCount, totalPages } = await queryCustomerOrders(parsed)
  return (
    <CustomerOrdersList
      customerName={getUserDisplayName(user)}
      rows={rows}
      totalCount={totalCount}
      totalPages={totalPages}
    />
  )
}

export default function (props: PageProps) {
  return (
    <PageShell offset="triple-header-footer">
      <Suspense
        fallback={<OrdersSkeleton variant="customer" />}
        key={JSON.stringify(use(props.searchParams))}
      >
        <CustomerOrdersContainer {...props} />
      </Suspense>
    </PageShell>
  )
}
