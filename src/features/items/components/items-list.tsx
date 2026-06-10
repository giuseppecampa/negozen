"use client"

import { CirclePlus, SearchX } from "lucide-react"
import { useTranslations } from "next-intl"
import { useQueryStates } from "nuqs"

import { AppEmptyState } from "@/components/app/app-empty-state"
import { buttonVariants } from "@/components/ui/button"
import { PageShell } from "@/components/ui/page-shell"
import { TENANT_ROUTES } from "@/constants/routes.constants"
import { ItemCard } from "@/features/items/components/item-card"
import { ItemsPaginationControls } from "@/features/items/components/items-pagination-controls"
import { itemsParsers } from "@/features/items/parsers"
import { PaginatedItems } from "@/features/items/types"
import { TenantMemberRole } from "@/generated/prisma/browser"
import { TenantLink } from "@/i18n/tenant-navigation"
import { useScrollRestoration } from "@/lib/hooks/use-scroll-restoration"
import { useScrollTopOnKeyChange } from "@/lib/hooks/use-scroll-top-on-key-change"
import { cn } from "@/utils/tailwind.utils"

type ItemsListProps = {
  items: PaginatedItems
  role: TenantMemberRole
}

function ItemsList({ items, role }: ItemsListProps) {
  const t = useTranslations("features.items.Items")
  const [query] = useQueryStates(itemsParsers)
  useScrollTopOnKeyChange(JSON.stringify(query))
  const saveScroll = useScrollRestoration("admin-items-scroll")

  if (items.rows.length === 0 && role === TenantMemberRole.CUSTOMER) {
    return (
      <PageShell centered className="gap-2 p-4" offset="double-header-footer">
        <AppEmptyState icon={SearchX} title={t("empty")} />
      </PageShell>
    )
  }

  return (
    <div className="flex flex-col">
      <ul
        className="grid grid-cols-2 flex-col gap-2 p-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6"
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("a")) saveScroll()
        }}
      >
        {role === TenantMemberRole.ADMIN && (
          <li className="contents">
            <TenantLink
              className={cn(
                buttonVariants({ variant: "outline" }),
                "text-md border-foreground! h-auto min-h-75 flex-col border-dashed sm:h-auto"
              )}
              href={TENANT_ROUTES.ADMIN_ITEMS_CREATE}
            >
              <CirclePlus className="size-8" strokeWidth={1} />
              {t("createItem")}
            </TenantLink>
          </li>
        )}
        {items.rows.map((item, index) => (
          <li className="contents" key={item.id}>
            <ItemCard
              href={
                role === TenantMemberRole.CUSTOMER
                  ? TENANT_ROUTES.ANONYMOUS_ITEM(item.id)
                  : TENANT_ROUTES.ADMIN_ITEM(item.id)
              }
              item={item}
              priority={index < 6}
              role={role}
            />
          </li>
        ))}
      </ul>
      <ItemsPaginationControls totalPages={items.totalPages} />
    </div>
  )
}

export { ItemsList }
