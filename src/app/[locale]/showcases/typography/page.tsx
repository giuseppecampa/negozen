import { Heading } from "@/components/ui/heading"
import { Separator } from "@/components/ui/separator"
import { Text } from "@/components/ui/text"

export default function () {
  return (
    <div className="flex flex-col gap-6 p-4">
      <section className="flex flex-col gap-1">
        <Separator />
        <Heading as="h2" variant="eyebrow">
          {"Heading variants"}
        </Heading>
        <Heading as="h1" variant="hero">
          {"hero"}
        </Heading>
        <Heading as="h1" variant="display">
          {"display"}
        </Heading>
        <Heading as="h2" variant="title">
          {"title"}
        </Heading>
        <Heading as="h3" variant="subtitle">
          {"subtitle"}
        </Heading>
        <Heading as="h3" variant="eyebrow">
          {"eyebrow"}
        </Heading>
      </section>

      <section className="flex flex-col gap-1">
        <Separator />
        <Heading as="h2" variant="eyebrow">
          {"Text variants × tones"}
        </Heading>
        <div className="grid grid-cols-[auto_1fr_1fr] items-baseline gap-x-6 gap-y-1">
          <Text tone="muted" variant="info">
            {"variant"}
          </Text>
          <Text tone="muted" variant="info">
            {"tone=default"}
          </Text>
          <Text tone="muted" variant="info">
            {"tone=muted"}
          </Text>
          {(["lead", "body", "helper", "info"] as const).map((variant) => (
            <div className="contents" key={variant}>
              <Text as="span" tone="muted" variant="info">
                {variant}
              </Text>
              <Text as="span" variant={variant}>
                {"The quick brown fox"}
              </Text>
              <Text as="span" tone="muted" variant={variant}>
                {"The quick brown fox"}
              </Text>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
