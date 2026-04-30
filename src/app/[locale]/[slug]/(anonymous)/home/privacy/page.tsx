import { getTranslations } from "next-intl/server"

import { Heading } from "@/components/ui/heading"
import { Separator } from "@/components/ui/separator"
import { Text } from "@/components/ui/text"

const SECTION_KEYS = [
  "controller",
  "dataCollected",
  "purposes",
  "legalBasis",
  "recipients",
  "transfers",
  "retention",
  "rights",
  "exerciseRights",
  "cookies",
] as const

export default async function () {
  const t = await getTranslations("pages.AnonymousPrivacy")
  return (
    <div className="mx-auto flex w-3xl max-w-full flex-col gap-8 p-3 pt-10">
      <header className="flex flex-col gap-2">
        <Heading as="h1" variant="display">
          {t("title")}
        </Heading>
        <Text tone="muted" variant="helper">
          {t("subtitle")}
        </Text>
        <Text tone="muted" variant="info">
          {t("lastUpdated")}
        </Text>
      </header>
      <Text>{t("intro")}</Text>
      {SECTION_KEYS.map((key) => (
        <section className="flex flex-col gap-3" key={key}>
          <Separator />
          <Heading as="h2">{t(`sections.${key}.title`)}</Heading>
          <Text className="whitespace-pre-line">{t(`sections.${key}.body`)}</Text>
        </section>
      ))}
    </div>
  )
}
