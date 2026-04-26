import { Suspense } from "react"
import z from "zod"

import { PokemonsGrid } from "@/features/pokemon/components/pokemons-grid"
import { PokemonsGridLoading } from "@/features/pokemon/components/pokemons-grid-loading"
import { PageProps } from "@/lib/types"

const ParamsSchema = z.object({
  types: z.string().default(""),
})

export default async function ({ searchParams }: PageProps) {
  const { types } = ParamsSchema.parse(await searchParams)
  return (
    <Suspense fallback={<PokemonsGridLoading />}>
      <PokemonsGrid types={types} />
    </Suspense>
  )
}
