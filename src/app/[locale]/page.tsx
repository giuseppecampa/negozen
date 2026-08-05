import { getTranslations } from "next-intl/server"
import Image from "next/image"
import { Suspense } from "react"

import { Heading } from "@/components/ui/heading"
import { Loader } from "@/components/ui/loader"
import { ModeToggle } from "@/components/ui/mode-toggle"
import { Text } from "@/components/ui/text"
import { ROUTES } from "@/constants/routes.constants"
import { queryTenants } from "@/features/tenants/queries"
import { Link } from "@/i18n/navigation"

async function Tenants() {
  const tenants = await queryTenants()
  return (
    <ul className="flex min-h-30 flex-wrap items-start justify-center gap-x-6 gap-y-7 sm:gap-x-8">
      {tenants.map((tenant) => (
        <li key={tenant.id}>
          <Link
            className="group flex w-20 flex-col items-center gap-2"
            href={`${ROUTES.ANONYMOUS_HOME(tenant.slug)}?welcome=1`}
          >
            <span className="relative size-16 overflow-hidden rounded-[18px] shadow-[0_8px_20px_-8px_rgba(0,0,0,0.25)] transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-active:scale-95">
              <Image
                alt={tenant.name}
                className="size-full object-cover"
                height={80}
                src={tenant.logoUrl}
                width={80}
              />
            </span>
            <Text
              as="span"
              className="w-full text-center text-xs leading-tight font-medium wrap-break-word hyphens-auto"
              variant="body"
            >
              {tenant.name}
            </Text>
          </Link>
        </li>
      ))}
    </ul>
  )
}

function AuroraBackground() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute -top-40 -left-40 size-[520px] rounded-full bg-[oklch(0.86_0.13_50/0.5)] blur-3xl dark:bg-[oklch(0.6_0.18_50/0.35)]" />
      <div className="absolute top-1/3 -right-32 size-[480px] rounded-full bg-[oklch(0.82_0.13_310/0.4)] blur-3xl dark:bg-[oklch(0.52_0.2_310/0.35)]" />
      <div className="absolute -bottom-32 left-1/4 size-[560px] rounded-full bg-[oklch(0.84_0.13_220/0.4)] blur-3xl dark:bg-[oklch(0.5_0.18_220/0.32)]" />
      <div className="bg-background/40 absolute inset-0 backdrop-blur-[80px]" />
      <div
        className="absolute inset-0 opacity-[0.09] dark:opacity-[0.1]"
        style={{
          backgroundImage: "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
          backgroundSize: "24px 24px",
        }}
      />
    </div>
  )
}

export default async function () {
  const t = await getTranslations("pages.Home")
  return (
    <div className="bg-background relative flex min-h-svh flex-col items-center justify-center overflow-hidden">
      <AuroraBackground />
      <div className="absolute top-3 right-3 z-10 sm:top-4 sm:right-4">
        <ModeToggle />
      </div>
      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center gap-10 px-4 py-16 sm:gap-14 sm:py-24">
        <div className="flex flex-col items-center gap-6 sm:gap-8">
          <Image
            alt="Negozen"
            className="hidden h-auto w-[200px] sm:w-[260px] dark:block"
            height={182}
            loading="eager"
            priority
            sizes="260px"
            src="/negozen.dark.svg"
            width={868}
          />
          <Image
            alt="Negozen"
            className="h-auto w-[200px] sm:w-[260px] dark:hidden"
            height={182}
            loading="eager"
            priority
            sizes="260px"
            src="/negozen.light.svg"
            width={868}
          />
          <Heading
            as="h1"
            className="max-w-2xl text-center text-xl tracking-tight text-balance md:text-2xl"
          >
            {t("tagline")}
          </Heading>
        </div>
        <Suspense
          fallback={
            <div className="flex min-h-30 items-center justify-center">
              <Loader />
            </div>
          }
        >
          <Tenants />
        </Suspense>
      </main>
    </div>
  )
}
