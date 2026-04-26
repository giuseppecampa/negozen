import "server-only"
import { getTranslations } from "next-intl/server"
import { ZodType } from "zod"

import { Prisma } from "@/generated/prisma/client"
import { ActionResult } from "@/utils/action.client.utils"

type ParsedValues<T> = { data: T; error?: never } | { data?: never; error: ActionResult }

export async function parseValues<T, V>(schema: ZodType<T>, values: V): Promise<ParsedValues<T>> {
  const result = schema.safeParse(values)
  if (result.success) {
    return { data: result.data }
  }
  const t = await getTranslations("actions.errors")
  return { error: { error: t("validation") } }
}

export async function createActionError<E>(
  error: E,
  prismaErrorKeys?: Record<string, string>
): Promise<ActionResult> {
  if (typeof error === "string") {
    return { error }
  }
  const t = await getTranslations()
  if (error instanceof Prisma.PrismaClientKnownRequestError && prismaErrorKeys?.[error.code]) {
    return { error: t(prismaErrorKeys[error.code]) }
  }
  return { error: t("actions.errors.generic") }
}
