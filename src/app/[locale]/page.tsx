import { ExternalLink } from "lucide-react"
import { getTranslations } from "next-intl/server"
import Image from "next/image"
import { Suspense } from "react"

import { buttonVariants } from "@/components/ui/button"
import { Heading } from "@/components/ui/heading"
import { Loader } from "@/components/ui/loader"
import { ModeToggle } from "@/components/ui/mode-toggle"
import { ROUTES } from "@/constants/routes.constants"
import { queryTenants } from "@/features/tenants/queries"
import { Link } from "@/i18n/navigation"
import { cn } from "@/utils/tailwind.utils"

async function Tenants() {
  const tenants = await queryTenants()
  return (
    <ul className="flex flex-wrap justify-center gap-3">
      {tenants.map((tenant) => (
        <Link
          className={cn(buttonVariants({ size: "sm" }), "gap-2 rounded-full")}
          href={`${ROUTES.ANONYMOUS_HOME(tenant.slug)}?welcome=1`}
          key={tenant.id}
          rel="noopener noreferrer"
          target="_blank"
        >
          <Image
            alt={tenant.name}
            className="rounded"
            height={24}
            src={tenant.logoUrl}
            width={24}
          />
          {tenant.name}
          <ExternalLink />
        </Link>
      ))}
    </ul>
  )
}

export default async function () {
  const t = await getTranslations("pages.Home")
  return (
    <div className="bg-background flex h-svh flex-col items-center justify-center gap-16">
      <div className="absolute top-2 right-2">
        <ModeToggle />
      </div>
      <div className="flex flex-col items-center gap-12 p-3">
        <Image
          alt="Negozen"
          className="hidden h-auto w-[240px] dark:block"
          height={182}
          loading="eager"
          priority
          sizes="240px"
          src="/negozen.dark.svg"
          width={868}
        />
        <Image
          alt="Negozen"
          className="h-auto w-[240px] dark:hidden"
          height={182}
          loading="eager"
          priority
          sizes="240px"
          src="/negozen.light.svg"
          width={868}
        />
        <Heading as="h2" className="font-bold">{t("tagline")}</Heading>
        <Suspense fallback={<Loader />}>
          <Tenants />
        </Suspense>
      </div>
    </div>
  )
}
