"use client"

import { ListFilter } from "lucide-react"
import { parseAsArrayOf, parseAsString, useQueryState } from "nuqs"
import { use } from "react"

import { InputSelect } from "@/components/input/input-select"
import { Button } from "@/components/ui/button"

type PokemonTypeFilterProps = {
  pokemonTypes: Promise<string[]>
}

function PokemonTypeFilter({ pokemonTypes }: PokemonTypeFilterProps) {
  const [selectedTypes, setSelectedTypes] = useQueryState(
    "types",
    parseAsArrayOf(parseAsString).withDefault([]).withOptions({ history: "push", shallow: false })
  )
  return (
    <InputSelect
      isMultiple
      onChangeValue={setSelectedTypes}
      options={use(pokemonTypes).map((type) => ({ label: type, value: type }))}
      Trigger={
        <Button className="glass size-10!" variant="outline">
          <ListFilter className="size-6" />
        </Button>
      }
      value={selectedTypes}
    />
  )
}

export { PokemonTypeFilter }
