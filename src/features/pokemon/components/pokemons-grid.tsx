import { dehydrate, HydrationBoundary } from "@tanstack/react-query"

import getQueryClient from "@/clients/query.client"
import { POKEMONS_PAGE_SIZE } from "@/constants/sizes.constants"
import { PokemonsGridInfinite } from "@/features/pokemon/components/pokemons-grid-infinite"
import { queryPokemons } from "@/features/pokemon/queries"
import { PokemonsResponse } from "@/features/pokemon/types"

type PokemonsGridProps = {
  types: string
}

async function PokemonsGrid({ types }: PokemonsGridProps) {
  const queryClient = getQueryClient()

  const pokemonsData = await queryPokemons({
    pageIndex: 0,
    pageSize: POKEMONS_PAGE_SIZE,
    types,
  })

  await queryClient.prefetchInfiniteQuery({
    getNextPageParam: (last: PokemonsResponse) => last.nextPageIndex,
    initialPageParam: 0,
    queryFn: () => pokemonsData,
    queryKey: ["pokemons", types],
  })

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <PokemonsGridInfinite />
    </HydrationBoundary>
  )
}

export { PokemonsGrid }
