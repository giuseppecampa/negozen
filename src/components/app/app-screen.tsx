"use client"

import { User } from "better-auth"
import { ArrowLeft } from "lucide-react"
import { useTranslations } from "next-intl"
import { useSearchParams, useSelectedLayoutSegments } from "next/navigation"
import { useQueryStates } from "nuqs"
import React from "react"

import { AppHeader } from "@/components/app/app-header"
import { AppHeaderDropdown } from "@/components/app/app-header-dropdown"
import { AdminNavigatorBadges, AppNavigator } from "@/components/app/app-navigator"
import { BackLink } from "@/components/ui/back-link"
import { Text } from "@/components/ui/text"
import { getNumberOfAppliedFilters, itemsParsers } from "@/features/items/parsers"
import { PersonType } from "@/features/tenants/queries"
import { Tenant } from "@/generated/prisma/browser"
import { cn } from "@/utils/tailwind.utils"

type AppScreenProps = React.PropsWithChildren<{
  adminNavigatorBadges?: AdminNavigatorBadges
  personType: PersonType
  showPrices: boolean
  tenant?: Tenant
  user?: User
}>

function AppScreen({
  adminNavigatorBadges,
  children,
  personType,
  showPrices,
  tenant,
  user,
}: AppScreenProps) {
  const [itemsSearchParams] = useQueryStates(itemsParsers)
  const segments = useSelectedLayoutSegments()
  const searchParams = useSearchParams()
  const l1Segment = segments.slice(-1)[0]
  const l2Segment = segments.slice(-2)[0]

  const subHeader =
    l1Segment === "items" || l1Segment === "customers"
      ? l1Segment
      : l1Segment === "orders" && l2Segment === "admin"
        ? "orders"
        : l1Segment === "orders" && l2Segment === "customer"
          ? "customerOrders"
          : undefined

  const withDoubleHeader = !!subHeader && !!tenant
  const withTripleHeader =
    withDoubleHeader &&
    (subHeader === "orders" ||
      subHeader === "customerOrders" ||
      (subHeader === "items" && getNumberOfAppliedFilters(itemsSearchParams) > 0))
  const withBack = l2Segment !== "invite" && searchParams.get("welcome") !== "1"
  const withNavigator = l2Segment !== "invite"

  return (
    <>
      <AppHeader
        personType={personType}
        showPrices={showPrices}
        subHeader={subHeader}
        tenant={tenant}
        user={user}
        withBack={withBack}
      />
      <main
        className={cn("transition-[margin-top] duration-300 ease-in-out", {
          "mb-footer": withNavigator,
          "mt-[calc(2*var(--header-height))]": withDoubleHeader && !withTripleHeader,
          "mt-[calc(3*var(--header-height))]": withTripleHeader,
          "mt-header": !withDoubleHeader,
        })}
      >
        {children}
      </main>
      {withNavigator && (
        <AppNavigator adminNavigatorBadges={adminNavigatorBadges} personType={personType} />
      )}
    </>
  )
}

function AppOwnerScreen({ children }: React.PropsWithChildren) {
  const t = useTranslations("pages.AppScreen")
  const segments = useSelectedLayoutSegments()
  const searchParams = useSearchParams()
  const l2Segment = segments.slice(-2)[0]
  const withBack = l2Segment !== "invite" && searchParams.get("welcome") !== "1"
  return (
    <div className="bg-background flex min-h-svh flex-col">
      <header className="glass fixed top-0 z-40 w-full gap-1">
        <div className="h-header flex items-center justify-between gap-3 p-2">
          <BackLink
            className={cn(
              "bg-card overflow-hidden transition-all duration-300 ease-in-out",
              withBack ? "opacity-100" : "-ml-3 w-0 opacity-0 sm:w-0"
            )}
            size="icon"
            variant="ghost"
          >
            <ArrowLeft className="size-5" />
          </BackLink>
          <Text className="grow">{t("ownerTitle")}</Text>
          <AppHeaderDropdown />
        </div>
      </header>
      <div className="mt-header">{children}</div>
    </div>
  )
}

export { AppOwnerScreen, AppScreen }
