import { dehydrate, HydrationBoundary } from "@tanstack/react-query"
import { Suspense, use } from "react"

import getQueryClient from "@/clients/query.client"
import { ScrollArea } from "@/components/ui/scroll-area"
import { TAGS } from "@/constants/tag.constants"
import { Items, ItemsSkeleton } from "@/features/items/components/items"
import { ItemsFiltersDrawer } from "@/features/items/components/items-filters-drawer"
import { itemsSearchParamsCache } from "@/features/items/parsers"
import { queryItemFilters, queryItems, queryItemSuggestions } from "@/features/items/queries"
import { requireTenant } from "@/features/tenants/queries"
import { TenantMemberRole } from "@/generated/prisma/client"
import { PageProps } from "@/lib/types"

async function ItemsContainer({ searchParams }: PageProps) {
  const [parsedSearchParams, tenant] = await Promise.all([
    itemsSearchParamsCache.parse(searchParams),
    requireTenant(),
  ])
  const items = await queryItems(parsedSearchParams)
  const queryClient = getQueryClient()
  await queryClient.prefetchQuery({
    queryFn: () => items,
    queryKey: [TAGS.TENANT_ITEMS(tenant.id), parsedSearchParams],
  })
  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Items items={items} role={TenantMemberRole.CUSTOMER} />
    </HydrationBoundary>
  )
}

async function PrefetchFiltersAndSuggestions({ searchParams }: PageProps) {
  const [parsedSearchParams, tenant] = await Promise.all([
    itemsSearchParamsCache.parse(searchParams),
    requireTenant(),
  ])
  const [itemFilters, itemSuggestions] = await Promise.all([
    queryItemFilters(parsedSearchParams),
    queryItemSuggestions(),
  ])
  const queryClient = getQueryClient()
  await queryClient.prefetchQuery({
    queryFn: () => itemFilters,
    queryKey: [TAGS.TENANT_ITEM_FILTERS(tenant.id), parsedSearchParams.q],
  })
  await queryClient.prefetchQuery({
    queryFn: () => itemSuggestions,
    queryKey: [TAGS.TENANT_ITEM_SUGGESTIONS(tenant.id)],
  })
  return <HydrationBoundary state={dehydrate(queryClient)} />
}

async function ItemsFiltersDrawerContainer() {
  const tenant = await requireTenant()
  return <ItemsFiltersDrawer tenantId={tenant.id} />
}

export default function (props: PageProps) {
  return (
    <>
      <div className="fixed right-4 bottom-4 z-20">
        <Suspense fallback={null}>
          <ItemsFiltersDrawerContainer />
        </Suspense>
      </div>
      <ScrollArea>
        <Suspense fallback={<ItemsSkeleton />} key={JSON.stringify(use(props.searchParams))}>
          <ItemsContainer {...props} />
        </Suspense>
      </ScrollArea>
      <Suspense fallback={null}>
        <PrefetchFiltersAndSuggestions {...props} />
      </Suspense>
    </>
  )
}
