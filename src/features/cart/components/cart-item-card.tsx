"use client"

import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { Image } from "@/components/ui/image"
import { TENANT_ROUTES } from "@/constants/routes.constants"
import { ITEM_CARD_IMAGE_SIZES, ItemCardFooter } from "@/features/items/components/item-card"
import { ItemPriceBreakdown } from "@/features/items/components/item-price-breakdown"
import { Item, TenantMemberRole } from "@/generated/prisma/browser"
import { TenantLink } from "@/i18n/tenant-navigation"
import { useCartProviderOptional } from "@/providers/cart.provider"
import { cn } from "@/utils/tailwind.utils"

function CartItemCard({ item }: { item: Item }) {
  const cart = useCartProviderOptional()
  const quantity = cart?.items.find((i) => i.itemId === item.id)?.quantity ?? 0
  const href = TENANT_ROUTES.ANONYMOUS_ITEM(item.id)
  return (
    <Card className="w-full gap-4 overflow-hidden p-2">
      <TenantLink className="contents" href={href}>
        <CardHeader className="grid-rows-none p-0">
          <CardTitle
            className={cn("text-base hover:underline", {
              "text-muted-foreground": !item.available,
            })}
          >
            {item.name}
          </CardTitle>
        </CardHeader>
      </TenantLink>
      <div className="flex gap-2">
        <TenantLink
          className="relative size-28 shrink-0 self-start overflow-hidden rounded-md"
          href={href}
        >
          <Image
            alt={item.name}
            classNameContainer={cn("h-full w-full", !item.available && "opacity-50")}
            fill
            imageUrl={item.imageUrl}
            sizes={ITEM_CARD_IMAGE_SIZES.CART_ROW_THUMB}
          />
        </TenantLink>
        <div className={cn("flex-1", !item.available && "opacity-50")}>
          <ItemPriceBreakdown
            discount={item.discount}
            excise={item.excise}
            packagingSize={item.packagingSize}
            price={item.price}
            quantity={quantity}
            quantityUnit={item.quantityUnit}
            vat={item.vat}
            weightPerPiece={item.weightPerPiece}
          />
        </div>
      </div>
      <ItemCardFooter
        className="w-75 max-w-full self-center p-0"
        item={item}
        role={TenantMemberRole.CUSTOMER}
      />
    </Card>
  )
}

export { CartItemCard }
