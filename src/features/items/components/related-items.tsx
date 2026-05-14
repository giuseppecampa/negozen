import { ArrowRight } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { Heading } from "@/components/ui/heading"
import { Separator } from "@/components/ui/separator"
import { TENANT_ROUTES } from "@/constants/routes.constants"
import { ITEM_CARD_IMAGE_SIZES, ItemCard } from "@/features/items/components/item-card"
import { queryRelatedItems } from "@/features/items/queries"
import { TenantMemberRole } from "@/generated/prisma/client"
import { TenantLink } from "@/i18n/tenant-navigation"
import { cn } from "@/utils/tailwind.utils"

type RelatedItemsProps = {
  ctaLabel: string
  filterId: "brand" | "category"
  filterValue: string
  items: Awaited<ReturnType<typeof queryRelatedItems>>["rows"]
  showCta: boolean
  title: string
}

function RelatedItems({
  ctaLabel,
  filterId,
  filterValue,
  items,
  showCta,
  title,
}: RelatedItemsProps) {
  if (items.length === 0) return null
  const filtersParam = encodeURIComponent(JSON.stringify([{ id: filterId, value: [filterValue] }]))
  return (
    <section className="flex w-full flex-col gap-6">
      <Separator className="bg-foreground/20" />
      <Heading as="h2">{title}</Heading>
      <ul className="grid w-full grid-cols-2 gap-3 sm:grid-cols-4">
        {items.map((item) => (
          <li className="contents" key={item.id}>
            <ItemCard
              href={TENANT_ROUTES.ANONYMOUS_ITEM(item.id)}
              item={item}
              role={TenantMemberRole.CUSTOMER}
              sizes={ITEM_CARD_IMAGE_SIZES.HOME_DISCOUNTED}
            />
          </li>
        ))}
      </ul>
      {showCta && (
        <TenantLink
          className={cn(
            buttonVariants({ size: "lg", variant: "hero" }),
            "mt-2 self-center whitespace-break-spaces"
          )}
          href={`${TENANT_ROUTES.ANONYMOUS_ITEMS}?filters=${filtersParam}`}
        >
          {ctaLabel}
          <ArrowRight />
        </TenantLink>
      )}
    </section>
  )
}

export { RelatedItems }
