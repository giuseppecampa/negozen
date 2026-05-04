"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Image } from "@/components/ui/image"
import { TENANT_ROUTES } from "@/constants/routes.constants"
import { ItemCardFooter } from "@/features/items/components/item-card"
import { ItemDiscountBadge } from "@/features/items/components/item-discount-badge"
import { ItemFinalPriceTag } from "@/features/items/components/item-final-price-tag"
import { Item, TenantMemberRole } from "@/generated/prisma/browser"
import { TenantLink } from "@/i18n/tenant-navigation"
import { useCartProviderOptional } from "@/providers/cart.provider"

function CartItemCard({ item }: { item: Item }) {
  const cart = useCartProviderOptional()
  const quantity = cart?.items.find((i) => i.itemId === item.id)?.quantity ?? 0
  const href = TENANT_ROUTES.ANONYMOUS_ITEM(item.id)
  return (
    <Card className="w-full flex-row gap-0 overflow-hidden p-0">
      <TenantLink className="relative w-24 shrink-0 self-stretch lg:w-32" href={href}>
        <Image
          alt={item.name}
          classNameContainer="h-full w-full"
          classNamePlaceholder="border-r"
          fill
          imageUrl={item.imageUrl}
          sizes="128px"
        />
        <ItemDiscountBadge discount={item.discount} />
      </TenantLink>
      <div className="flex flex-1 flex-col">
        <TenantLink className="contents" href={href}>
          <CardHeader className="grid-rows-none p-1.5 lg:p-2">
            <CardTitle className="line-clamp-2 text-sm hover:underline lg:text-base">
              {item.name}
            </CardTitle>
          </CardHeader>
        </TenantLink>
        <CardContent className="flex-1 p-1.5 lg:p-2">
          <ItemFinalPriceTag
            effectivePrice={item.effectivePrice}
            packagingSize={item.packagingSize}
            quantity={quantity}
            vat={item.vat}
          />
        </CardContent>
        <ItemCardFooter
          className="w-full max-w-60 self-end"
          item={item}
          role={TenantMemberRole.CUSTOMER}
        />
      </div>
    </Card>
  )
}

export { CartItemCard }
