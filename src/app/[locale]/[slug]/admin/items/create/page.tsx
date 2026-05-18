import { requireTenantAdmin } from "@/features/access/dal"
import { ItemCreateView } from "@/features/items/components/item-create-view"
import { queryItemBrands, queryItemCategories } from "@/features/items/queries"
import { UserRole } from "@/generated/prisma/client"

export default async function () {
  const [{ user }, categories, brands] = await Promise.all([
    requireTenantAdmin(),
    queryItemCategories(),
    queryItemBrands(),
  ])

  return (
    <ItemCreateView
      brands={brands}
      categories={categories}
      isPlatformOwner={user.role === UserRole.PLATFORM_OWNER}
    />
  )
}
