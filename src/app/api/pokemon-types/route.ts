import { NextResponse } from "next/server"

import { queryPokemonTypes } from "@/features/pokemon/queries"

export async function GET() {
  return NextResponse.json(await queryPokemonTypes())
}
