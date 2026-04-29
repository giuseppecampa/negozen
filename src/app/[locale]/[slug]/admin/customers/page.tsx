import { PageShell } from "@/components/ui/page-shell"
import { CustomersList } from "@/features/customers/components/customers-list"
import { queryCustomers } from "@/features/customers/queries"

export default async function () {
  const customers = await queryCustomers()
  return (
    <PageShell offset="double-header-footer">
      <CustomersList customers={customers} />
    </PageShell>
  )
}
