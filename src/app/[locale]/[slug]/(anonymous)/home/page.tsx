import { ArrowRight } from "lucide-react"
import { getTranslations } from "next-intl/server"

import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Heading } from "@/components/ui/heading"
import { Separator } from "@/components/ui/separator"
import { Text } from "@/components/ui/text"
import { TENANT_ROUTES } from "@/constants/routes.constants"
import { ITEM_CARD_IMAGE_SIZES, ItemCard } from "@/features/items/components/item-card"
import { queryItemBrands, queryItemCategories, queryItems } from "@/features/items/queries"
import { TenantProfile } from "@/features/tenants/components/tenant-profile"
import { requireTenant } from "@/features/tenants/queries"
import { TenantMemberRole } from "@/generated/prisma/client"
import { TenantLink } from "@/i18n/tenant-navigation"
import { cn } from "@/utils/tailwind.utils"

const DISCOUNTED_ITEMS_TAKE = 4

const DISCOUNTED_FILTER = [
  { id: "onlyAvailable", value: ["Solo disponibili"] },
  { id: "onlyDiscounted", value: ["Solo scontati"] },
]

export default async function () {
  const [t, tenant, categories, brands, discountedItems] = await Promise.all([
    getTranslations("pages.AnonymousHome"),
    requireTenant(),
    queryItemCategories(),
    queryItemBrands(),
    queryItems({
      filters: DISCOUNTED_FILTER,
      pageIndex: 0,
      pageSize: DISCOUNTED_ITEMS_TAKE,
      q: "",
      sorting: [],
    }),
  ])
  const valorizedCategories = categories.filter(Boolean)
  const valorizedBrands = brands.filter(Boolean)
  return (
    <div className="mx-auto flex w-4xl max-w-full flex-col items-center gap-16 p-3 pt-16 md:gap-24 md:pt-24">
      <section className="flex flex-col items-center gap-6">
        <Heading as="h1" className="text-center" variant="display">
          {t("welcome", { name: tenant.name })}
        </Heading>
        <Text align="center" className="max-w-xl text-balance" tone="muted" variant="lead">
          {t("tagline")}
        </Text>
        <TenantLink
          className={cn(buttonVariants({ size: "lg", variant: "hero" }), "mt-2 self-center")}
          href={TENANT_ROUTES.ANONYMOUS_ITEMS}
        >
          {t("viewAllItems")}
          <ArrowRight />
        </TenantLink>
      </section>
      {discountedItems.rows.length > 0 && (
        <section className="flex w-full flex-col gap-6">
          <Separator className="bg-foreground/20" />
          <Heading as="h2">{t("discountedTitle")}</Heading>
          <ul className="grid w-full grid-cols-2 gap-3 sm:grid-cols-4">
            {discountedItems.rows.map((item, index) => (
              <li className="contents" key={item.id}>
                <ItemCard
                  href={TENANT_ROUTES.ANONYMOUS_ITEM(item.id)}
                  item={item}
                  priority={index < DISCOUNTED_ITEMS_TAKE}
                  role={TenantMemberRole.CUSTOMER}
                  sizes={ITEM_CARD_IMAGE_SIZES.HOME_DISCOUNTED}
                />
              </li>
            ))}
          </ul>
          <TenantLink
            className={cn(buttonVariants({ size: "lg", variant: "hero" }), "mt-2 self-center")}
            href={`${TENANT_ROUTES.ANONYMOUS_ITEMS}?filters=${encodeURIComponent(JSON.stringify(DISCOUNTED_FILTER))}`}
          >
            {t("viewAllDiscounted")}
            <ArrowRight />
          </TenantLink>
        </section>
      )}
      {valorizedCategories.length > 0 && (
        <section className="flex w-full flex-col gap-6">
          <Separator className="bg-foreground/20" />
          <Heading as="h2">{t("allCategories")}</Heading>
          <div className="flex w-full flex-wrap gap-2">
            {valorizedCategories.map((category) => (
              <Badge key={category} size="md" variant="highlighted">
                <TenantLink
                  href={`${TENANT_ROUTES.ANONYMOUS_ITEMS}?filters=${encodeURIComponent(JSON.stringify([{ id: "category", value: [category] }]))}`}
                >
                  {category}
                </TenantLink>
              </Badge>
            ))}
          </div>
        </section>
      )}
      {valorizedBrands.length > 0 && (
        <section className="flex w-full flex-col gap-6">
          <Separator className="bg-foreground/20" />
          <Heading as="h2">{t("allBrands")}</Heading>
          <div className="flex w-full flex-wrap gap-2">
            {valorizedBrands.map((brand) => (
              <Badge key={brand} size="md" variant="highlighted">
                <TenantLink
                  href={`${TENANT_ROUTES.ANONYMOUS_ITEMS}?filters=${encodeURIComponent(JSON.stringify([{ id: "brand", value: [brand] }]))}`}
                >
                  {brand}
                </TenantLink>
              </Badge>
            ))}
          </div>
        </section>
      )}
      <section className="flex w-full flex-col gap-6">
        <Separator className="bg-foreground/20" />
        <Heading as="h2">{t("info")}</Heading>
        <TenantProfile tenant={tenant} />
      </section>
    </div>
  )
}
