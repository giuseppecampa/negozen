"use client"

import { useInfiniteQuery } from "@tanstack/react-query"
import { parseAsString, useQueryState } from "nuqs"
import { useEffect } from "react"
import { useIntersectionObserver } from "usehooks-ts"

import { Loader } from "@/components/ui/loader"
import { POKEMONS_PAGE_SIZE } from "@/constants/sizes.constants"
import { PokemonCard } from "@/features/pokemon/components/pokemon-card"
import { PokemonsGridLoading } from "@/features/pokemon/components/pokemons-grid-loading"
import { PokemonsResponse } from "@/features/pokemon/types"

function usePokemonsGridInfinite() {
  const [types] = useQueryState("types", parseAsString.withDefault(""))

  const {
    data: pokemons = [],
    fetchNextPage,
    hasNextPage,
    isFetching,
    isFetchingNextPage,
  } = useInfiniteQuery({
    getNextPageParam: (last: PokemonsResponse) => last.nextPageIndex,
    initialPageParam: 0,
    queryFn: ({ pageParam = 0 }) =>
      fetch(
        `/api/pokemons?pageIndex=${pageParam}&pageSize=${POKEMONS_PAGE_SIZE}&types=${types}`
      ).then((res) => res.json()),
    queryKey: ["pokemons", types],
    select: ({ pages }) => pages.flatMap(({ data }) => data),
  })

  const isFetchingFirstPage = isFetching && !isFetchingNextPage

  const { isIntersecting, ref } = useIntersectionObserver()

  useEffect(() => {
    if (isIntersecting && hasNextPage) {
      fetchNextPage()
    }
  }, [isIntersecting, hasNextPage, fetchNextPage])

  useEffect(() => {
    window.scrollTo({ behavior: "smooth", top: 0 })
  }, [types])

  return { hasNextPage, isFetchingFirstPage, pokemons, ref }
}

function PokemonsGridInfinite() {
  const ops = usePokemonsGridInfinite()

  if (ops.isFetchingFirstPage) {
    return <PokemonsGridLoading />
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-4 p-4 pt-0 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {ops.pokemons.map((pokemon, index) => (
          <PokemonCard key={index} pokemon={pokemon} />
        ))}
      </div>
      {ops.hasNextPage && (
        <div className="flex justify-center py-8" ref={ops.ref}>
          <Loader className="size-8" />
        </div>
      )}
    </>
  )
}

export { PokemonsGridInfinite }
