import { requireNotAdminOrOwner } from "@/features/access/dal"
import { LayoutProps } from "@/lib/types"

export default async function ({ children }: LayoutProps) {
  await requireNotAdminOrOwner()
  return children
}
