import { getTranslations } from "next-intl/server"
import z from "zod"

import { PageShell } from "@/components/ui/page-shell"
import { Text } from "@/components/ui/text"
import { requireTenantAdmin } from "@/features/access/dal"
import { ItemUpdateView } from "@/features/items/components/item-update-view"
import { queryItem, queryItemBrands, queryItemCategories } from "@/features/items/queries"
import { UserRole } from "@/generated/prisma/client"
import { PageProps } from "@/lib/types"

const ParamsSchema = z.object({ id: z.string().default("") })

export default async function ({ params }: PageProps) {
  const { id } = ParamsSchema.parse(await params)

  const [{ user }, item, categories, brands] = await Promise.all([
    requireTenantAdmin(),
    queryItem(id),
    queryItemCategories(),
    queryItemBrands(),
  ])

  if (item) {
    return (
      <ItemUpdateView
        brands={brands}
        categories={categories}
        isPlatformOwner={user.role === UserRole.PLATFORM_OWNER}
        item={item}
        key={`${item.id}-${item.updatedAt}`}
      />
    )
  }

  const t = await getTranslations("pages.AdminItem")
  return (
    <PageShell centered offset="header-footer">
      <Text align="center" tone="muted" variant="lead">
        {t("notFound")}
      </Text>
    </PageShell>
  )
}
