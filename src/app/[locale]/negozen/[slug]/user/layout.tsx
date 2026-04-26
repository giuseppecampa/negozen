import { requireNotAdminOrOwner, requireUser } from "@/features/access/dal"
import { LayoutProps } from "@/lib/types"

export default async function ({ children }: LayoutProps) {
  await requireNotAdminOrOwner()
  await requireUser()
  return children
}
