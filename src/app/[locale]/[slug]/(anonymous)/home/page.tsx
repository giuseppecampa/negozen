import { ArrowRight } from "lucide-react"
import { getTranslations } from "next-intl/server"

import { AppAurora } from "@/components/app/app-aurora"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Heading } from "@/components/ui/heading"
import { Text } from "@/components/ui/text"
import { TENANT_ROUTES } from "@/constants/routes.constants"
import { ITEM_CARD_IMAGE_SIZES, ItemCard } from "@/features/items/components/item-card"
import { ItemCategoryTile } from "@/features/items/components/item-category-tile"
import { getItemsFiltersHref } from "@/features/items/parsers"
import { queryItemBrandGroups, queryItemCategoryGroups, queryItems } from "@/features/items/queries"
import { TenantProfile } from "@/features/tenants/components/tenant-profile"
import { requireTenant } from "@/features/tenants/queries"
import { TenantMemberRole } from "@/generated/prisma/client"
import { TenantLink } from "@/i18n/tenant-navigation"
import { cn } from "@/utils/tailwind.utils"

const DISCOUNTED_ITEMS_TAKE = 4

const HOME_BRANDS_TAKE = 12

const DISCOUNTED_FILTER = [
  { id: "onlyAvailable", value: ["Solo disponibili"] },
  { id: "onlyDiscounted", value: ["Solo scontati"] },
]

function HomeSectionHeading({ children }: React.PropsWithChildren) {
  return (
    <div className="flex flex-col items-center gap-3">
      <Heading align="center" as="h2">
        {children}
      </Heading>
      <span
        aria-hidden
        className="via-highlighted/60 h-px w-48 bg-linear-to-r from-transparent to-transparent md:w-64"
      />
    </div>
  )
}

export default async function () {
  const [t, tenant, categories, brands, discountedItems] = await Promise.all([
    getTranslations("pages.AnonymousHome"),
    requireTenant(),
    queryItemCategoryGroups(),
    queryItemBrandGroups(),
    queryItems({
      filters: DISCOUNTED_FILTER,
      pageIndex: 0,
      pageSize: DISCOUNTED_ITEMS_TAKE,
      q: "",
      sorting: [],
    }),
  ])
  return (
    <div className="flex flex-col gap-16 pb-3 md:gap-24">
      <section className="relative isolate w-full overflow-hidden border-b px-3 py-10 md:py-14">
        <AppAurora />
        <div className="mx-auto flex w-4xl max-w-full flex-col items-center gap-6">
          <Heading
            as="h1"
            className="from-foreground via-foreground to-highlighted bg-linear-to-br bg-clip-text pb-1 text-center text-transparent"
            variant="display"
          >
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
        </div>
      </section>
      <div className="mx-auto flex w-4xl max-w-full flex-col items-center gap-16 px-3 md:gap-24">
        {discountedItems.rows.length > 0 && (
          <section className="flex w-full flex-col gap-8 md:gap-10">
            <HomeSectionHeading>{t("discountedTitle")}</HomeSectionHeading>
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
              href={getItemsFiltersHref(DISCOUNTED_FILTER)}
            >
              {t("viewAllDiscounted")}
              <ArrowRight />
            </TenantLink>
          </section>
        )}
        {categories.length > 0 && (
          <section className="flex w-full flex-col gap-8 md:gap-10">
            <HomeSectionHeading>{t("categoriesTitle")}</HomeSectionHeading>
            <ul className="grid w-full grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {categories.map((category, index) => (
                <li key={category.value}>
                  <ItemCategoryTile
                    countLabel={t("itemsCount", { count: category.count })}
                    href={getItemsFiltersHref([{ id: "category", value: [category.value] }])}
                    index={index}
                    name={category.value}
                  />
                </li>
              ))}
            </ul>
          </section>
        )}
        {brands.length > 0 && (
          <section className="flex w-full flex-col gap-8 md:gap-10">
            <HomeSectionHeading>{t("brandsTitle")}</HomeSectionHeading>
            <ul className="flex w-full flex-wrap gap-2">
              {brands.slice(0, HOME_BRANDS_TAKE).map((brand) => (
                <li key={brand.value}>
                  <Badge
                    asChild
                    className="transition-[translate,background-color,box-shadow] hover:-translate-y-0.5"
                    size="md"
                    variant="glass"
                  >
                    <TenantLink href={getItemsFiltersHref([{ id: "brand", value: [brand.value] }])}>
                      <Text as="span" className="font-semibold">
                        {brand.value}
                      </Text>
                      <Text aria-hidden as="span" className="font-normal" tone="muted">
                        ·
                      </Text>
                      <Text as="span" className="font-normal" tone="muted">
                        {brand.count}
                      </Text>
                    </TenantLink>
                  </Badge>
                </li>
              ))}
            </ul>
            {brands.length > HOME_BRANDS_TAKE && (
              <TenantLink
                className={cn(buttonVariants({ size: "lg", variant: "hero" }), "mt-2 self-center")}
                href={TENANT_ROUTES.ANONYMOUS_ITEMS}
              >
                {t("viewAllBrands")}
                <ArrowRight />
              </TenantLink>
            )}
          </section>
        )}
        <section className="flex w-full flex-col gap-8 md:gap-10">
          <HomeSectionHeading>{t("info")}</HomeSectionHeading>
          <TenantProfile tenant={tenant} />
        </section>
      </div>
    </div>
  )
}
