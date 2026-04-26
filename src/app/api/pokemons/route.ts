import { NextRequest, NextResponse } from "next/server"
import z from "zod"

import { queryPokemons } from "@/features/pokemon/queries"

const ParamsSchema = z.object({
  pageIndex: z.string().default("0").transform(Number),
  pageSize: z.string().default("12").transform(Number),
  types: z.string().default(""),
})

export async function GET(request: NextRequest) {
  const { pageIndex, pageSize, types } = ParamsSchema.parse(request.nextUrl.searchParams)
  return NextResponse.json(await queryPokemons({ pageIndex, pageSize, types }))
}
