import { redirectAfterAccess } from "@/features/access/actions"
import { getUser } from "@/features/access/queries"
import { LayoutProps } from "@/lib/types"

export default async function ({ children }: LayoutProps) {
  if (await getUser()) {
    await redirectAfterAccess()
  }
  return children
}
