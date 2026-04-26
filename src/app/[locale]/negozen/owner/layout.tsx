import { AppOwnerScreen } from "@/components/app/app-screen"
import { requirePlatformOwner } from "@/features/access/dal"
import { LayoutProps } from "@/lib/types"

export default async function ({ children }: LayoutProps) {
  await requirePlatformOwner()
  return <AppOwnerScreen>{children}</AppOwnerScreen>
}
