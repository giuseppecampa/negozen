import { Skeleton } from "@/components/ui/skeleton"
import { POKEMONS_PAGE_SIZE } from "@/constants/sizes.constants"

function PokemonsGridLoading() {
  return (
    <div className="grid grid-cols-2 gap-4 p-4 pt-0 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {Array.from({ length: POKEMONS_PAGE_SIZE }).map((_, index) => (
        <Skeleton className="h-50 rounded-xl md:h-80" key={index} />
      ))}
    </div>
  )
}

export { PokemonsGridLoading }
