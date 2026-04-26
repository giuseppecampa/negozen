import { requireTenantCustomer } from "@/features/access/dal"
import { LayoutProps } from "@/lib/types"

export default async function ({ children }: LayoutProps) {
  await requireTenantCustomer()
  return children
}
