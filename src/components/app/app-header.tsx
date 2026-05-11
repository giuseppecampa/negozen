"use client"

import { User } from "better-auth"
import { ArrowLeft } from "lucide-react"
import Image from "next/image"
import { useQueryStates } from "nuqs"

import { AppHeaderDropdown } from "@/components/app/app-header-dropdown"
import { NAVIGATOR_LINKS } from "@/components/app/app-navigator.constants"
import { AppRefreshButton } from "@/components/app/app-refresh-button"
import { BackLink } from "@/components/ui/back-link"
import { ModeToggle } from "@/components/ui/mode-toggle"
import { Text } from "@/components/ui/text"
import { CustomersSearchCommand } from "@/features/customers/components/customers-search-command"
import { ItemsFiltersChips } from "@/features/items/components/items-filters-chips"
import { ItemsFiltersDrawerTrigger } from "@/features/items/components/items-filters-drawer"
import { ItemsSearchCommand } from "@/features/items/components/items-search-command"
import { ItemsSortingDropdown } from "@/features/items/components/items-sorting-dropdown"
import { getNumberOfAppliedFilters, itemsParsers } from "@/features/items/parsers"
import { OrdersSearchCommand } from "@/features/orders/components/orders-search-command"
import { OrdersStatusChips } from "@/features/orders/components/orders-status-chips"
import { OrdersTimeRangeFilter } from "@/features/orders/components/orders-time-range-filter"
import { PersonType } from "@/features/tenants/queries"
import { Tenant } from "@/generated/prisma/browser"
import { TenantLink, useTenantPathname } from "@/i18n/tenant-navigation"
import { cn } from "@/utils/tailwind.utils"

type DoubleHeaderRowProps = {
  showPrices: boolean
  subHeader: NonNullable<AppHeaderProps["subHeader"]>
  tenant: Tenant
}

function DoubleHeaderRow({ showPrices, subHeader, tenant }: DoubleHeaderRowProps) {
  return (
    <div className="h-header flex items-center justify-between gap-3 px-2 pb-2">
      {subHeader === "items" && (
        <>
          <ItemsFiltersDrawerTrigger />
          <ItemsSearchCommand tenantId={tenant.id} />
          <ItemsSortingDropdown showPrices={showPrices} />
        </>
      )}
      {subHeader === "customers" && (
        <>
          <CustomersSearchCommand />
          <AppRefreshButton />
        </>
      )}
      {subHeader === "orders" && (
        <>
          <OrdersTimeRangeFilter />
          <OrdersSearchCommand tenantId={tenant.id} />
          <AppRefreshButton />
        </>
      )}
      {subHeader === "customerOrders" && (
        <>
          <OrdersTimeRangeFilter withLabel />
          <AppRefreshButton withLabel />
        </>
      )}
    </div>
  )
}

type TripleHeaderRowProps = {
  subHeader: NonNullable<AppHeaderProps["subHeader"]>
}

function TripleHeaderRow({ subHeader }: TripleHeaderRowProps) {
  return (
    <div className="h-header flex items-center gap-3 px-2 pb-2">
      {(subHeader === "orders" || subHeader === "customerOrders") && <OrdersStatusChips />}
      {subHeader === "items" && <ItemsFiltersChips />}
    </div>
  )
}

type AppHeaderProps = {
  personType: PersonType
  showPrices: boolean
  subHeader?: "customerOrders" | "customers" | "items" | "orders"
  tenant?: Tenant
  user?: User
  withBack: boolean
}

function AppHeader({ personType, showPrices, subHeader, tenant, user, withBack }: AppHeaderProps) {
  const pathname = useTenantPathname()
  const personLinks = NAVIGATOR_LINKS[personType]
  const matchedLink = personLinks.find((link) => pathname.startsWith(link.route))
  const [itemsSearchParams] = useQueryStates(itemsParsers)
  const withDoubleHeader = !!subHeader && !!tenant
  const withTripleHeader =
    withDoubleHeader &&
    (subHeader === "orders" ||
      subHeader === "customerOrders" ||
      (subHeader === "items" && getNumberOfAppliedFilters(itemsSearchParams) > 0))
  return (
    <header className="glass fixed top-0 z-40 w-full">
      <div className="h-header flex items-center justify-between gap-3 p-2">
        <BackLink
          className={cn(
            "bg-card overflow-hidden transition-all duration-300 ease-in-out",
            withBack ? "opacity-100" : "-ml-3 w-0 opacity-0 sm:w-0"
          )}
          size="icon"
          variant="outline"
        >
          <ArrowLeft className="size-5" />
        </BackLink>
        {tenant && (
          <>
            <TenantLink href={personLinks[0].route}>
              <Image
                alt="Logo"
                className="bg-background flex size-11 items-center justify-center rounded-md sm:size-9"
                height={44}
                src={tenant.logoUrl}
                width={44}
              />
            </TenantLink>
            <Text className="grow">{matchedLink?.label ?? tenant.name}</Text>
          </>
        )}
        {user ? <AppHeaderDropdown slug={tenant?.slug} /> : <ModeToggle />}
      </div>
      {withDoubleHeader && (
        <>
          <DoubleHeaderRow showPrices={showPrices} subHeader={subHeader} tenant={tenant} />
          <div
            className={cn(
              "overflow-hidden transition-[height] duration-300 ease-in-out",
              withTripleHeader ? "h-header" : "h-0"
            )}
          >
            <TripleHeaderRow subHeader={subHeader} />
          </div>
        </>
      )}
    </header>
  )
}

export { AppHeader }
