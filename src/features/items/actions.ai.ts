"use server"

import "server-only"
import { getTranslations } from "next-intl/server"

import { requirePlatformOwner } from "@/features/access/dal"
import { normalizeName, normalizeTitleCase } from "@/lib/utils/normalize.utils"
import anthropic from "@/services/anthropic.service"

const MODEL = "claude-haiku-4-5"
const MAX_FILE_SIZE = 10 * 1024 * 1024
const ALLOWED_MIME = ["image/jpeg", "image/png", "image/webp"] as const

export type ItemAiSuggestion = {
  brand?: string
  category?: string
  description?: string
  name?: string
}

type AiResult =
  | { error: string; suggestion?: never }
  | { error?: never; suggestion: ItemAiSuggestion }

const SYSTEM_PROMPT = `You help an Italian e-commerce admin precompile a product (Item) from a photo.
Identify the product in the image, then use web_search to verify brand, official name, category, and a concise public description.
Prefer official manufacturer pages and reputable retailers. Cross-check the brand on at least two sources before committing.
When confident, call the submit_item_fields tool exactly once with your best guesses.
Leave a field undefined when you are not confident — do NOT invent data.
All strings must be in Italian. Respect the max lengths declared in the tool schema.
For "category" prefer a single common noun (e.g. "vino rosso", "smartphone", "detersivo").`

function normalize(value: string | undefined, max: number, fn?: (v: string) => string) {
  if (!value) return undefined
  const cleaned = (fn ?? ((v) => v.trim()))(value)
  if (!cleaned) return undefined
  return cleaned.length > max ? cleaned.slice(0, max) : cleaned
}

export async function suggestItemFields(formData: FormData): Promise<AiResult> {
  await requirePlatformOwner()
  const t = await getTranslations("actions.items.ai")

  const file = formData.get("image")
  if (!(file instanceof File) || file.size === 0) {
    return { error: t("imageMissing") }
  }
  if (file.size > MAX_FILE_SIZE) {
    return { error: t("imageTooLarge") }
  }
  if (!ALLOWED_MIME.includes(file.type as (typeof ALLOWED_MIME)[number])) {
    return { error: t("imageType") }
  }

  const base64 = Buffer.from(await file.arrayBuffer()).toString("base64")

  try {
    const response = await anthropic.messages.create({
      max_tokens: 1024,
      messages: [
        {
          content: [
            {
              source: {
                data: base64,
                media_type: file.type as "image/jpeg" | "image/png" | "image/webp",
                type: "base64",
              },
              type: "image",
            },
            {
              text: "Analyze this product image and precompile the Item fields. Use web search to verify. Then call submit_item_fields.",
              type: "text",
            },
          ],
          role: "user",
        },
      ],
      model: MODEL,
      system: SYSTEM_PROMPT,
      tool_choice: { disable_parallel_tool_use: true, type: "auto" },
      tools: [
        { max_uses: 2, name: "web_search", type: "web_search_20250305" },
        {
          description:
            "Submit the precompiled product fields. Omit any field you are not confident about.",
          input_schema: {
            additionalProperties: false,
            properties: {
              brand: { description: "Brand name, max 50 chars.", maxLength: 50, type: "string" },
              category: {
                description: "Short product category, max 50 chars.",
                maxLength: 50,
                type: "string",
              },
              description: {
                description: "Concise product description in Italian, max 500 chars.",
                maxLength: 500,
                type: "string",
              },
              name: {
                description: "Official product name, max 50 chars.",
                maxLength: 50,
                type: "string",
              },
            },
            type: "object",
          },
          name: "submit_item_fields",
        },
      ],
    })

    const toolUse = response.content.find(
      (block) => block.type === "tool_use" && block.name === "submit_item_fields"
    )
    if (toolUse?.type !== "tool_use") {
      return { error: t("noSuggestion") }
    }

    const input = toolUse.input as ItemAiSuggestion
    const suggestion: ItemAiSuggestion = {
      brand: normalize(input.brand, 50, normalizeTitleCase),
      category: normalize(input.category, 50, normalizeTitleCase),
      description: normalize(input.description, 500),
      name: normalize(input.name, 50, normalizeName),
    }

    if (!suggestion.name && !suggestion.brand && !suggestion.category && !suggestion.description) {
      return { error: t("noSuggestion") }
    }

    return { suggestion }
  } catch (error) {
    console.error("[ai.suggestItemFields] failed", error)
    return { error: t("generic") }
  }
}
