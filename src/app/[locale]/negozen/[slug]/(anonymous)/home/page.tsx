import { ArrowRight } from "lucide-react"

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
  { id: "onlyDiscounted", value: ["Solo scontati"] },
  { id: "onlyAvailable", value: ["Solo disponibili"] },
]

export default async function () {
  const [tenant, categories, brands, discountedItems] = await Promise.all([
    requireTenant(),
    queryItemCategories(),
    queryItemBrands(),
    queryItems({ filters: DISCOUNTED_FILTER, pageIndex: 0, pageSize: 4, q: "", sorting: [] }),
  ])
  const valorizedCategories = categories.filter(Boolean)
  const valorizedBrands = brands.filter(Boolean)
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col items-center gap-10 p-3 pt-10">
      <Heading as="h1" variant="display">
        {`Benvenuti in ${tenant.name}`}
      </Heading>
      <TenantLink
        className={cn(buttonVariants({ size: "lg" }), "rounded-xl")}
        href={TENANT_ROUTES.ANONYMOUS_ITEMS}
      >
        {"Visualizza tutti gli articoli"}
        <ArrowRight />
      </TenantLink>
      {discountedItems.rows.length > 0 && (
        <section className="relative flex w-full flex-col gap-5">
          <Separator />
          <Heading as="h2">{"Articoli in promozione"}</Heading>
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
            {"Visualizza tutti gli articoli in promozione"}
            <ArrowRight />
          </TenantLink>
        </section>
      )}
      {valorizedCategories.length > 0 && (
        <section className="relative flex w-full flex-col gap-5">
          <Separator />
          <Heading as="h2">{"Tutte le categorie"}</Heading>
          <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-3">
            {valorizedCategories.map((category) => (
              <TenantLink
                className={cn(buttonVariants({ size: "lg" }), "h-20 rounded-xl")}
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
          <Heading as="h2">{"Tutti i brand"}</Heading>
          <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-3">
            {valorizedBrands.map((brand) => (
              <TenantLink
                className={cn(buttonVariants({ size: "lg" }), "h-20 rounded-xl")}
                href={`${TENANT_ROUTES.ANONYMOUS_ITEMS}?filters=${encodeURIComponent(JSON.stringify([{ id: "brand", value: [brand] }]))}`}
                key={brand}
              >
                {brand}
              </TenantLink>
            ))}
          </div>
        </section>
      )}
      <section className="relative flex w-full flex-col gap-5">
        <Separator />
        <Heading as="h2">{"Informazioni"}</Heading>
        <TenantProfile tenant={tenant} />
      </section>
    </div>
  )
}
