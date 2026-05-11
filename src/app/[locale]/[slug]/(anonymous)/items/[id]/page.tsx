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
import { queryItem } from "@/features/items/queries"
import { queryTenantMember } from "@/features/tenants/queries"
import { TenantMemberRole, TenantMemberStatus } from "@/generated/prisma/client"
import { PageProps } from "@/lib/types"

const ParamsSchema = z.object({ id: z.string().default("") })

export default async function ({ params }: PageProps) {
  const { id } = ParamsSchema.parse(await params)
  const [t, item, tenantMember] = await Promise.all([
    getTranslations("pages.AnonymousItem"),
    queryItem(id),
    queryTenantMember(),
  ])

  const isPendingApproval = tenantMember?.status !== TenantMemberStatus.APPROVED

  if (item) {
    return (
      <PageShell centered className="p-2" offset="header-footer">
        <Card className="relative mx-auto grid w-4xl max-w-full grid-cols-1 gap-0 overflow-hidden rounded-4xl p-0 sm:grid-cols-2">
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
              size="lg"
              vat={item.vat}
            />
            <ItemCardFooter item={item} role={TenantMemberRole.CUSTOMER} />
          </div>
        </Card>
      </PageShell>
    )
  }

  return (
    <PageShell centered className="gap-2 p-4" offset="header-footer">
      <SearchX className="text-muted-foreground size-10" />
      <Text tone="muted" variant="lead">
        {t("notFound")}
      </Text>
    </PageShell>
  )
}
