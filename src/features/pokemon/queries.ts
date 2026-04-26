import "server-only"
import { cacheLife } from "next/cache"

import { sleep } from "@/utils/basic.utils"

import { pokemons } from "./data"

export async function queryPokemonTypes() {
  "use cache"

  console.log("queryPokemonTypes")

  await sleep(2500)

  return Array.from(new Set(pokemons.map((pokemon) => pokemon.type).flat()))
}

export async function queryPokemons({
  pageIndex,
  pageSize,
  types,
}: {
  pageIndex: number
  pageSize: number
  types: string
}) {
  console.log("queryPokemons", pageIndex, pageSize, types)

  const startIndex = pageIndex * pageSize
  const endIndex = (pageIndex + 1) * pageSize

  const filteredPokemons =
    types.length > 0
      ? pokemons.filter((pokemon) => pokemon.type.some((type) => types.includes(type)))
      : pokemons

  const data = filteredPokemons.slice(startIndex, endIndex)
  const nextPageIndex = endIndex < filteredPokemons.length ? pageIndex + 1 : undefined

  await sleep(1500)

  return { data, nextPageIndex }
}

export async function queryPokemon({ id }: { id: number }) {
  "use cache"
  cacheLife({ stale: 10 })

  console.log("queryPokemon", id)

  await sleep(1500)

  return pokemons.find((pokemon) => pokemon.id === id)
}
