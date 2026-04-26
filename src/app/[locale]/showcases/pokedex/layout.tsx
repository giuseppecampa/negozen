import { Suspense } from "react"

import { PokemonTypeFilter } from "@/features/pokemon/components/pokemon-type-filter"
import { queryPokemonTypes } from "@/features/pokemon/queries"
import { LayoutProps } from "@/lib/types"

export default function ({ children }: LayoutProps) {
  const pokemonTypes = queryPokemonTypes()
  return (
    <>
      {children}
      <div className="fixed bottom-6 left-6 z-10">
        <Suspense>
          <PokemonTypeFilter pokemonTypes={pokemonTypes} />
        </Suspense>
      </div>
    </>
  )
}
