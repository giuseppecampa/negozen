import Image from "next/image"

import { Text } from "@/components/ui/text"
import { ROUTES } from "@/constants/routes.constants"
import { Pokemon } from "@/features/pokemon/types"
import { Link } from "@/i18n/navigation"
import { cn } from "@/utils/tailwind.utils"

type PokemonCardProps = {
  pokemon: Pokemon
}

function PokemonCard({ pokemon }: PokemonCardProps) {
  return (
    <Link
      className={cn(
        "border-card-foreground/10 bg-card relative overflow-hidden rounded-xl border-2 transition duration-300 hover:shadow-lg",
        {
          "border-apple-indigo/25":
            pokemon.type.includes("Poison") && !pokemon.type.includes("Grass"),
          "border-apple-yellow/25": pokemon.type.includes("Electric"),
          "border-destructive/25": pokemon.type.includes("Fire"),
          "border-highlighted/25": pokemon.type.includes("Water"),
          "border-success/25": pokemon.type.includes("Grass"),
        }
      )}
      href={ROUTES.SHOWCASES_POKEMON(pokemon.id)}
      key={pokemon.id}
      scroll={false}
    >
      <div
        className={cn("bg-card flex w-full justify-center p-3", {
          "bg-apple-indigo/10": pokemon.type.includes("Poison") && !pokemon.type.includes("Grass"),
          "bg-apple-yellow/10": pokemon.type.includes("Electric"),
          "bg-destructive/10": pokemon.type.includes("Fire"),
          "bg-highlighted/10": pokemon.type.includes("Water"),
          "bg-success/10": pokemon.type.includes("Grass"),
        })}
      >
        <Image
          alt={pokemon.name.english}
          height={200}
          priority
          src={`https://raw.githubusercontent.com/fanzeyi/pokemon.json/refs/heads/master/images/${pokemon.id.toString().padStart(3, "0")}.png`}
          width={200}
        />
      </div>
      <div className="flex flex-col gap-2 p-3">
        <Text variant="lead">{pokemon.name.english}</Text>
        <div className="flex gap-1">
          {pokemon.type.map((type) => (
            <Text
              className={cn("bg-card-foreground/10 rounded-lg px-2 py-1", {
                "bg-apple-indigo/10 text-apple-indigo": type === "Poison",
                "bg-apple-yellow/10 text-apple-yellow": type === "Electric",
                "text-destructive bg-destructive/10": type === "Fire",
                "text-highlighted bg-highlighted/10": type === "Water",
                "text-success bg-success/10": type === "Grass",
              })}
              key={type}
              tone="muted"
              variant="helper"
            >
              {type}
            </Text>
          ))}
        </div>
      </div>
    </Link>
  )
}

export { PokemonCard }
