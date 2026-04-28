import { inferParserType, parseAsString } from "nuqs/server"

export const customersParsers = {
  q: parseAsString.withDefault(""),
}

export type CustomersSearchParams = inferParserType<typeof customersParsers>
