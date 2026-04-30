import { CirclePlus, SearchX } from "lucide-react"
import { getTranslations } from "next-intl/server"

import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { PageShell } from "@/components/ui/page-shell"
import { Skeleton } from "@/components/ui/skeleton"
import { Text } from "@/components/ui/text"
import { TENANT_ROUTES } from "@/constants/routes.constants"
import { ItemCard } from "@/features/items/components/item-card"
import { ItemsPaginationControls } from "@/features/items/components/items-pagination-controls"
import { ItemsScrollTop } from "@/features/items/components/items-scroll-top"
import { PaginatedItems } from "@/features/items/types"
import { TenantMemberRole } from "@/generated/prisma/client"
import { TenantLink } from "@/i18n/tenant-navigation"
import { cn } from "@/utils/tailwind.utils"

function ItemCardSkeleton() {
  return (
    <Card className="relative w-full gap-0 overflow-hidden p-0">
      <Skeleton className="aspect-square w-full rounded-none" />
      <CardHeader className="grid-rows-none p-1.5 lg:p-2">
        <Skeleton className="h-4 w-full rounded-sm" />
        <Skeleton className="mt-1 h-4 w-3/5 rounded-sm" />
      </CardHeader>
      <CardContent className="mt-auto p-1.5 lg:p-2">
        <Skeleton className="h-4 w-12 rounded-sm" />
      </CardContent>
      <CardFooter className="justify-end gap-1.5 p-1.5 lg:p-2">
        <Skeleton className="size-8 rounded-full" />
      </CardFooter>
    </Card>
  )
}

function ItemsSkeleton() {
  return (
    <ul className="grid grid-cols-2 flex-col gap-2 p-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {Array.from({ length: 12 }).map((_, index) => (
        <li className="contents" key={index}>
          <ItemCardSkeleton />
        </li>
      ))}
    </ul>
  )
}

type ItemsProps = {
  items: PaginatedItems
  role: TenantMemberRole
}

async function Items({ items, role }: ItemsProps) {
  const t = await getTranslations("features.items.Items")
  if (items.rows.length === 0) {
    return (
      <PageShell centered className="gap-2 p-4" offset="double-header-footer">
        <ItemsScrollTop />
        <SearchX className="text-muted-foreground size-10" />
        <Text tone="muted" variant="lead">
          {t("empty")}
        </Text>
      </PageShell>
    )
  }
  return (
    <div className="flex flex-col">
      <ItemsScrollTop />
      <ul className="grid grid-cols-2 flex-col gap-2 p-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {role === TenantMemberRole.ADMIN && (
          <li className="contents">
            <TenantLink
              className={cn(
                buttonVariants({ variant: "outline" }),
                "text-md border-foreground! aspect-2/3 size-full flex-col border-dashed"
              )}
              href={TENANT_ROUTES.ADMIN_ITEMS_CREATE}
            >
              <CirclePlus className="size-8" strokeWidth={1} />
              {t("createItem")}
            </TenantLink>
          </li>
        )}
        {items.rows.map((item) => (
          <li className="contents" key={item.id}>
            <ItemCard
              href={
                role === TenantMemberRole.CUSTOMER
                  ? TENANT_ROUTES.ANONYMOUS_ITEM(item.id)
                  : TENANT_ROUTES.ADMIN_ITEM(item.id)
              }
              item={item}
              role={role}
            />
          </li>
        ))}
      </ul>
      <ItemsPaginationControls totalPages={items.totalPages} />
    </div>
  )
}

export { Items, ItemsSkeleton }
