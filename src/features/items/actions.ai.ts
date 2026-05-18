"use server"

import "server-only"
import { getTranslations } from "next-intl/server"

import { requirePlatformOwner } from "@/features/access/dal"
import { normalizeName, normalizeTitleCase } from "@/features/items/utils"
import anthropic from "@/services/anthropic.service"

const MODEL = "claude-haiku-4-5"
const MAX_FILE_SIZE = 10 * 1024 * 1024
const SCRAPE_TIMEOUT_MS = 8000
const ALLOWED_MIME = ["image/jpeg", "image/png", "image/webp"] as const
type AllowedMime = (typeof ALLOWED_MIME)[number]

export type AiSuggestionPayload = {
  brand?: string
  category?: string
  description?: string
  imageDataUrl?: string
  name?: string
}

type AiResult =
  | { error: string; suggestion?: never }
  | { error?: never; suggestion: AiSuggestionPayload }

const SYSTEM_PROMPT = `You help an Italian e-commerce admin precompile a product (Item) from a photo.
Identify the product in the image, then use web_search to verify brand, official name, category, and a concise public description.
Prefer official manufacturer pages and reputable retailers. Cross-check the brand on at least two sources before committing.
When confident, call the submit_item_fields tool exactly once with your best guesses.
Leave a field undefined when you are not confident — do NOT invent data.
All strings must be in Italian. Respect the max lengths declared in the tool schema.
For "category" prefer a single common noun (e.g. "vino rosso", "smartphone", "detersivo").
For "image_url" pick a direct URL to a clean product image (white/transparent background preferred) from the official manufacturer page or a reputable retailer found via web_search. The URL must end with the image file (jpg, jpeg, png, webp) and be publicly accessible. Omit it if you are not confident or no suitable image was found.`

function normalize(value: string | undefined, max: number, fn?: (v: string) => string) {
  if (!value) return undefined
  const cleaned = (fn ?? ((v) => v.trim()))(value)
  if (!cleaned) return undefined
  return cleaned.length > max ? cleaned.slice(0, max) : cleaned
}

const BROWSER_HEADERS = {
  "Accept-Language": "it-IT,it;q=0.9,en;q=0.8",
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36",
}

function extractOgImage(html: string, baseUrl: string): string | undefined {
  const patterns = [
    /<meta[^>]+property=["']og:image(?::secure_url)?["'][^>]+content=["']([^"']+)["']/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image(?::secure_url)?["']/i,
    /<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i,
  ]
  for (const re of patterns) {
    const match = html.match(re)
    if (match?.[1]) {
      try {
        return new URL(match[1], baseUrl).toString()
      } catch {
        return undefined
      }
    }
  }
  return undefined
}

async function fetchImageAsDataUrl(url: string, depth = 0): Promise<string | undefined> {
  if (!/^https:\/\//i.test(url) || depth > 1) return undefined
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), SCRAPE_TIMEOUT_MS)
  try {
    const response = await fetch(url, {
      headers: { Accept: "image/*,text/html;q=0.5", ...BROWSER_HEADERS },
      redirect: "follow",
      signal: controller.signal,
    })
    if (!response.ok) return undefined
    const mime = response.headers.get("content-type")?.split(";")[0].trim().toLowerCase()

    if (mime === "text/html") {
      const html = await response.text()
      const ogUrl = extractOgImage(html, response.url)
      if (!ogUrl) return undefined
      return fetchImageAsDataUrl(ogUrl, depth + 1)
    }

    if (!mime || !ALLOWED_MIME.includes(mime as AllowedMime)) return undefined
    const buffer = Buffer.from(await response.arrayBuffer())
    if (buffer.byteLength === 0 || buffer.byteLength > MAX_FILE_SIZE) return undefined
    return `data:${mime};base64,${buffer.toString("base64")}`
  } catch (error) {
    console.error("[ai.fetchImage] failed", error)
    return undefined
  } finally {
    clearTimeout(timeout)
  }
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
              brand: { description: "Brand name, max 30 chars.", maxLength: 30, type: "string" },
              category: {
                description: "Short product category, max 30 chars.",
                maxLength: 30,
                type: "string",
              },
              description: {
                description: "Concise product description in Italian, max 500 chars.",
                maxLength: 500,
                type: "string",
              },
              image_url: {
                description:
                  "Direct HTTPS URL to a clean product image (jpg, jpeg, png, webp) from an official or reputable source. Omit if unsure.",
                format: "uri",
                type: "string",
              },
              name: {
                description: "Official product name, max 30 chars.",
                maxLength: 30,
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

    const input = toolUse.input as { image_url?: string } & AiSuggestionPayload
    const imageDataUrl = input.image_url ? await fetchImageAsDataUrl(input.image_url) : undefined
    const suggestion: AiSuggestionPayload = {
      brand: normalize(input.brand, 30, normalizeTitleCase),
      category: normalize(input.category, 30, normalizeTitleCase),
      description: normalize(input.description, 500),
      imageDataUrl,
      name: normalize(input.name, 30, normalizeName),
    }

    if (
      !suggestion.name &&
      !suggestion.brand &&
      !suggestion.category &&
      !suggestion.description &&
      !suggestion.imageDataUrl
    ) {
      return { error: t("noSuggestion") }
    }

    return { suggestion }
  } catch (error) {
    console.error("[ai.suggestItemFields] failed", error)
    return { error: t("generic") }
  }
}
