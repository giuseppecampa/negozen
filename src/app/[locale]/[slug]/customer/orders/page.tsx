import { MessageCircle } from "lucide-react"
import { getTranslations } from "next-intl/server"

import { Heading } from "@/components/ui/heading"
import { PageShell } from "@/components/ui/page-shell"
import { Text } from "@/components/ui/text"
import { requireTenantCustomer } from "@/features/access/dal"
import { OrderCustomerCard } from "@/features/orders/components/order-customer-card"
import { queryCustomerOrders } from "@/features/orders/queries"

export default async function () {
  const { tenant, user } = await requireTenantCustomer()
  const [t, orders] = await Promise.all([
    getTranslations("pages.CustomerOrders"),
    queryCustomerOrders(tenant.id, user.id),
  ])

  if (orders.length === 0) {
    return (
      <PageShell centered className="gap-4 p-4" offset="header-footer">
        <MessageCircle className="text-muted-foreground size-10" />
        <Text tone="muted" variant="lead">
          {t("empty")}
        </Text>
      </PageShell>
    )
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4 p-3">
      <Heading as="h1">{t("title")}</Heading>
      <ul className="flex flex-col gap-3">
        {orders.map((order) => (
          <li className="contents" key={order.id}>
            <OrderCustomerCard order={order} />
          </li>
        ))}
      </ul>
    </div>
  )
}
