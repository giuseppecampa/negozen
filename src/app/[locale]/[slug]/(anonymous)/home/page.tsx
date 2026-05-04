import { ArrowRight } from "lucide-react"
import { getTranslations } from "next-intl/server"

import { buttonVariants } from "@/components/ui/button"
import { Heading } from "@/components/ui/heading"
import { Separator } from "@/components/ui/separator"
import { TENANT_ROUTES } from "@/constants/routes.constants"
import { ItemCard } from "@/features/items/components/item-card"
import { queryItemBrands, queryItemCategories, queryItems } from "@/features/items/queries"
import { TenantProfile } from "@/features/tenants/components/tenant-profile"
import { requireTenant } from "@/features/tenants/queries"
import { TenantMemberRole } from "@/generated/prisma/client"
import { TenantLink } from "@/i18n/tenant-navigation"
import { cn } from "@/utils/tailwind.utils"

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
    queryItems({ filters: DISCOUNTED_FILTER, pageIndex: 0, pageSize: 4, q: "", sorting: [] }),
  ])
  const valorizedCategories = categories.filter(Boolean)
  const valorizedBrands = brands.filter(Boolean)
  return (
    <div className="mx-auto flex w-4xl max-w-full flex-col items-center gap-10 p-3 pt-10">
      <Heading as="h1" className="text-center" variant="display">
        {t("welcome", { name: tenant.name })}
      </Heading>
      <TenantLink
        className={cn(buttonVariants({ size: "lg" }), "rounded-xl")}
        href={TENANT_ROUTES.ANONYMOUS_ITEMS}
      >
        {t("viewAllItems")}
        <ArrowRight />
      </TenantLink>
      {discountedItems.rows.length > 0 && (
        <section className="relative flex w-full flex-col gap-5">
          <Separator />
          <Heading as="h2">{t("discountedTitle")}</Heading>
          <ul className="grid w-full grid-cols-2 gap-3 sm:grid-cols-4">
            {discountedItems.rows.map((item) => (
              <li className="contents" key={item.id}>
                <ItemCard
                  href={TENANT_ROUTES.ANONYMOUS_ITEM(item.id)}
                  item={item}
                  role={TenantMemberRole.CUSTOMER}
                />
              </li>
            ))}
          </ul>
          <TenantLink
            className={cn(buttonVariants({ size: "lg" }), "mt-5 self-center rounded-xl")}
            href={`${TENANT_ROUTES.ANONYMOUS_ITEMS}?filters=${encodeURIComponent(JSON.stringify(DISCOUNTED_FILTER))}`}
          >
            {t("viewAllDiscounted")}
            <ArrowRight />
          </TenantLink>
        </section>
      )}
      <section className="relative flex w-full flex-col gap-5">
        <Separator />
        <Heading as="h2">{t("info")}</Heading>
        <TenantProfile tenant={tenant} />
      </section>
      {valorizedCategories.length > 0 && (
        <section className="relative flex w-full flex-col gap-5">
          <Separator />
          <Heading as="h2">{t("allCategories")}</Heading>
          <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-3">
            {valorizedCategories.map((category) => (
              <TenantLink
                className={cn(
                  buttonVariants({ size: "lg", variant: "outline" }),
                  "bg-card rounded-xl text-center whitespace-break-spaces"
                )}
                href={`${TENANT_ROUTES.ANONYMOUS_ITEMS}?filters=${encodeURIComponent(JSON.stringify([{ id: "category", value: [category] }]))}`}
                key={category}
              >
                {category}
              </TenantLink>
            ))}
          </div>
        </section>
      )}
      {valorizedBrands.length > 0 && (
        <section className="relative flex w-full flex-col gap-5">
          <Separator />
          <Heading as="h2">{t("allBrands")}</Heading>
          <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-3">
            {valorizedBrands.map((brand) => (
              <TenantLink
                className={cn(
                  buttonVariants({ size: "lg", variant: "outline" }),
                  "bg-card rounded-xl text-center whitespace-break-spaces"
                )}
                href={`${TENANT_ROUTES.ANONYMOUS_ITEMS}?filters=${encodeURIComponent(JSON.stringify([{ id: "brand", value: [brand] }]))}`}
                key={brand}
              >
                {brand}
              </TenantLink>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
