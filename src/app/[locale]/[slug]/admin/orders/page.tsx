import { PageShell } from "@/components/ui/page-shell"
import { OrdersList } from "@/features/orders/components/orders-list"
import { queryOrders } from "@/features/orders/queries"

export default async function () {
  const orders = await queryOrders()
  return (
    <PageShell offset="double-header-footer">
      <OrdersList orders={orders} />
    </PageShell>
  )
}
