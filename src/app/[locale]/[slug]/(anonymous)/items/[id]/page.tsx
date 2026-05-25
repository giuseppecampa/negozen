import { Info, SearchX } from "lucide-react"
import { getTranslations } from "next-intl/server"
import z from "zod"

import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Heading } from "@/components/ui/heading"
import { Image } from "@/components/ui/image"
import { PageShell } from "@/components/ui/page-shell"
import { Text } from "@/components/ui/text"
import { ITEM_CARD_IMAGE_SIZES, ItemCardFooter } from "@/features/items/components/item-card"
import { ItemDiscountBadge } from "@/features/items/components/item-discount-badge"
import { ItemExciseBadge } from "@/features/items/components/item-excise-badge"
import { ItemPriceTag } from "@/features/items/components/item-price-tag"
import { ItemShareButton } from "@/features/items/components/item-share-button"
import { ItemWeightBadge } from "@/features/items/components/item-weight-badge"
import { RelatedItems } from "@/features/items/components/related-items"
import { ITEM_QUANTITY_UNIT_CONFIG } from "@/features/items/constants"
import { queryItem, queryRelatedItems } from "@/features/items/queries"
import { getItemPriceUnit } from "@/features/items/utils"
import { queryTenantMember } from "@/features/tenants/queries"
import { TenantMemberRole, TenantMemberStatus } from "@/generated/prisma/client"
import { PageProps } from "@/lib/types"
import { formatAmount } from "@/utils/format.utils"

const ParamsSchema = z.object({ id: z.string().default("") })

const RELATED_ITEMS_TAKE = 4

export default async function ({ params }: PageProps) {
  const { id } = ParamsSchema.parse(await params)
  const [t, tCard, item, tenantMember] = await Promise.all([
    getTranslations("pages.AnonymousItem"),
    getTranslations("features.items.ItemCard"),
    queryItem(id),
    queryTenantMember(),
  ])

  const isPendingApproval = tenantMember?.status !== TenantMemberStatus.APPROVED

  if (!item) {
    return (
      <PageShell centered className="gap-2 p-4" offset="header-footer">
        <SearchX className="text-muted-foreground size-10" />
        <Text tone="muted" variant="lead">
          {t("notFound")}
        </Text>
      </PageShell>
    )
  }

  const [sameCategoryItems, sameBrandItems] = await Promise.all([
    queryRelatedItems("category", item.category, item.id, RELATED_ITEMS_TAKE),
    queryRelatedItems("brand", item.brand, item.id, RELATED_ITEMS_TAKE),
  ])

  return (
    <PageShell className="items-center p-2" offset="header-footer">
      <div className="mx-auto flex w-4xl max-w-full flex-col gap-16 md:gap-24">
        <Card className="relative grid grid-cols-1 gap-0 overflow-hidden rounded-4xl p-0 sm:grid-cols-2">
          <div className="relative">
            <Image
              alt={item.name}
              classNameContainer="aspect-square w-full overflow-hidden"
              classNamePlaceholder="border-b sm:border-r sm:border-b-0"
              fetchPriority="high"
              fill
              imageUrl={item.imageUrl}
              loading="eager"
              sizes={ITEM_CARD_IMAGE_SIZES.DETAIL_PAGE}
            />
            <ItemDiscountBadge discount={item.discount} size="lg" />
          </div>
          <div className="flex grow flex-col gap-4 p-4 sm:border-l">
            <Heading as="h1">{item.name}</Heading>
            <div className="flex flex-wrap gap-3">
              <Badge size="sm">{item.category}</Badge>
              <Badge size="sm">{item.brand}</Badge>
              <ItemWeightBadge
                maxOrderWeight={item.maxOrderWeight}
                minOrderWeight={item.minOrderWeight}
              />
              {item.packagingSize > 1 && (
                <Badge size="sm">
                  {tCard.rich("packagingHint", {
                    count: item.packagingSize,
                    priced: item.effectivePrice && !item.weightPerPiece ? "yes" : "no",
                    unit: (chunks) => <Text as="span">{chunks}</Text>,
                    unitPrice: item.effectivePrice ? formatAmount(item.effectivePrice, 2) : "",
                  })}
                </Badge>
              )}
              {!!item.weightPerPiece && item.weightPerPiece > 0 && (
                <Badge size="sm">
                  {tCard.rich("weightPerPieceHint", {
                    priced: item.effectivePrice ? "yes" : "no",
                    unit: (chunks) => <Text as="span">{chunks}</Text>,
                    unitPrice: item.effectivePrice ? formatAmount(item.effectivePrice, 2) : "",
                    weightPerPiece: formatAmount(item.weightPerPiece, 2),
                    wUnit: ITEM_QUANTITY_UNIT_CONFIG[getItemPriceUnit(item)].symbol,
                  })}
                </Badge>
              )}
            </div>
            {item.description && <Text tone="muted">{item.description}</Text>}
            <ItemExciseBadge excise={item.excise} />
            <ItemShareButton />
            {isPendingApproval && (
              <Badge
                className="mt-auto gap-2 rounded-md p-1 whitespace-normal sm:p-2"
                size="sm"
                variant="highlighted"
              >
                <Info className="shrink-0" />
                <Text>{t("priceHiddenNotApproved")}</Text>
              </Badge>
            )}
            <ItemPriceTag
              className="mt-auto p-1.5"
              discount={item.discount}
              effectivePrice={item.effectivePrice}
              packagingSize={item.packagingSize}
              price={item.price}
              quantityUnit={item.quantityUnit}
              size="lg"
              vat={item.vat}
              weightPerPiece={item.weightPerPiece}
            />
            <ItemCardFooter item={item} role={TenantMemberRole.CUSTOMER} />
          </div>
        </Card>
        {item.category && (
          <RelatedItems
            ctaLabel={t("viewAllCategory", { category: item.category })}
            filterId="category"
            filterValue={item.category}
            items={sameCategoryItems.rows}
            showCta={sameCategoryItems.totalCount > sameCategoryItems.rows.length}
            title={t("sameCategory", { category: item.category })}
          />
        )}
        {item.brand && (
          <RelatedItems
            ctaLabel={t("viewAllBrand", { brand: item.brand })}
            filterId="brand"
            filterValue={item.brand}
            items={sameBrandItems.rows}
            showCta={sameBrandItems.totalCount > sameBrandItems.rows.length}
            title={t("sameBrand", { brand: item.brand })}
          />
        )}
      </div>
    </PageShell>
  )
}
