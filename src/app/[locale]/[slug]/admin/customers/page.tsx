import { PageShell } from "@/components/ui/page-shell"
import { CustomersList } from "@/features/customers/components/customers-list"
import { queryCustomers } from "@/features/customers/queries"

export default async function () {
  const customers = await queryCustomers()
  return (
    <PageShell className="items-center" offset="header-footer">
      <CustomersList customers={customers} />
    </PageShell>
  )
}
