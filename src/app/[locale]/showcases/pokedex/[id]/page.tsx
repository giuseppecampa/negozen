import Image from "next/image"
import z from "zod"

import { Heading } from "@/components/ui/heading"
import { Text } from "@/components/ui/text"
import { queryPokemon } from "@/features/pokemon/queries"
import { PageProps } from "@/lib/types"
import { cn } from "@/utils/tailwind.utils"

const ParamsSchema = z.object({
  id: z.string().default("0").transform(Number),
})

export default async function ({ params }: PageProps) {
  const { id } = ParamsSchema.parse(await params)

  const pokemon = await queryPokemon({ id })

  if (pokemon) {
    return (
      <div className="flex flex-col gap-4">
        <Heading align="center" as="h1">
          {pokemon.name.english}
        </Heading>
        <div
          className={cn("bg-background flex w-full justify-center p-4", {
            "bg-error/10": pokemon.type.includes("Fire"),
            "bg-highlight/10": pokemon.type.includes("Water"),
            "bg-success/10": pokemon.type.includes("Grass"),
            "bg-violet-600/10": pokemon.type.includes("Poison") && !pokemon.type.includes("Grass"),
            "bg-yellow-600/10": pokemon.type.includes("Electric"),
          })}
        >
          <Image
            alt={pokemon.name.english}
            height={300}
            loading="eager"
            src={`https://raw.githubusercontent.com/fanzeyi/pokemon.json/refs/heads/master/images/${pokemon.id.toString().padStart(3, "0")}.png`}
            width={300}
          />
        </div>
        <div className="flex flex-col gap-3 p-4 md:p-8">
          <div>
            <Heading as="h2" className="mb-2">
              Type
            </Heading>
            <div className="flex gap-2">
              {pokemon.type.map((type) => (
                <Text
                  as="span"
                  className={cn("rounded-lg px-3 py-1", {
                    "bg-apple-indigo/10 text-apple-indigo": type === "Poison",
                    "bg-apple-yellow/10 text-apple-yellow": type === "Electric",
                    "bg-card": !["Poison", "Electric", "Fire", "Water", "Grass"].includes(type),
                    "bg-destructive/10 text-destructive": type === "Fire",
                    "bg-highlighted/10 text-highlighted": type === "Water",
                    "bg-success/10 text-success": type === "Grass",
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
          <div>
            <Heading as="h2" className="mb-2">
              Base Stats
            </Heading>
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-card flex items-center justify-between rounded-lg p-2">
                <Text as="span" tone="muted" variant="helper">
                  HP
                </Text>
                <Text as="span" tone="muted" variant="helper">
                  {pokemon.base.HP}
                </Text>
              </div>
              <div className="bg-card flex items-center justify-between rounded-lg p-2">
                <Text as="span" tone="muted" variant="helper">
                  Attack
                </Text>
                <Text as="span" tone="muted" variant="helper">
                  {pokemon.base.Attack}
                </Text>
              </div>
              <div className="bg-card flex items-center justify-between rounded-lg p-2">
                <Text as="span" tone="muted" variant="helper">
                  Defense
                </Text>
                <Text as="span" tone="muted" variant="helper">
                  {pokemon.base.Defense}
                </Text>
              </div>
              <div className="bg-card flex items-center justify-between rounded-lg p-2">
                <Text as="span" tone="muted" variant="helper">
                  Sp. Attack
                </Text>
                <Text as="span" tone="muted" variant="helper">
                  {pokemon.base["Sp. Attack"]}
                </Text>
              </div>
              <div className="bg-card flex items-center justify-between rounded-lg p-2">
                <Text as="span" tone="muted" variant="helper">
                  Sp. Defense
                </Text>
                <Text as="span" tone="muted" variant="helper">
                  {pokemon.base["Sp. Defense"]}
                </Text>
              </div>
              <div className="bg-card flex items-center justify-between rounded-lg p-2">
                <Text as="span" tone="muted" variant="helper">
                  Speed
                </Text>
                <Text as="span" tone="muted" variant="helper">
                  {pokemon.base.Speed}
                </Text>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return null
}
