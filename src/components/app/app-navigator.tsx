"use client"

import React, { useEffect, useState } from "react"

import { buttonVariants } from "@/components/ui/button"
import { Text } from "@/components/ui/text"
import { TENANT_ROUTES } from "@/constants/routes.constants"
import { PersonType } from "@/features/tenants/queries"
import { TenantLink, useTenantPathname } from "@/i18n/tenant-navigation"
import { useCartProvider } from "@/providers/cart.provider"
import { cn } from "@/utils/tailwind.utils"

import { NAVIGATOR_LINKS } from "./app-navigator.constants"

export type AdminNavigatorBadges = Partial<Record<string, number>>

function AppNavigatorLinkBadge({ children, count }: React.PropsWithChildren<{ count: number }>) {
  return (
    <Text as="span" className="relative inline-flex">
      {children}
      {count > 0 && (
        <Text
          as="span"
          className="bg-badge text-badge-foreground absolute -top-2 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 leading-none"
          variant="info"
        >
          {count > 99 ? "99+" : count}
        </Text>
      )}
    </Text>
  )
}

function AppNavigatorLinkCartBadge({ children }: React.PropsWithChildren) {
  const { totalQuantity } = useCartProvider()
  return <AppNavigatorLinkBadge count={totalQuantity}>{children}</AppNavigatorLinkBadge>
}

type AppNavigatorLinkProps = {
  adminNavigatorBadges?: AdminNavigatorBadges
  isPending: boolean
  isSelected: boolean
  link: (typeof NAVIGATOR_LINKS)[PersonType][number]
  onNavigate: (route: string) => void
}

function AppNavigatorLink({
  adminNavigatorBadges,
  isPending,
  isSelected,
  link,
  onNavigate,
}: AppNavigatorLinkProps) {
  const badgeCount = adminNavigatorBadges?.[link.route]
  return (
    <TenantLink
      className={cn(
        buttonVariants({ size: "icon", variant: isSelected ? "default" : "ghost" }),
        "text-background hover:bg-background hover:text-foreground min-w-9 rounded-full duration-300 sm:w-auto sm:px-3 [&_svg:not([class*='size-'])]:size-5",
        isSelected && "bg-background text-foreground",
        isPending && "animate-pulse",
        link.classNameLink
      )}
      href={link.route}
      onClick={() => onNavigate(link.route)}
    >
      {link.route === TENANT_ROUTES.USER_CART ? (
        <AppNavigatorLinkCartBadge>{link.icon}</AppNavigatorLinkCartBadge>
      ) : badgeCount === undefined ? (
        link.icon
      ) : (
        <AppNavigatorLinkBadge count={badgeCount}>{link.icon}</AppNavigatorLinkBadge>
      )}
      <Text as="span" className={cn("hidden sm:block", link.classNameLabel)}>
        {link.label}
      </Text>
    </TenantLink>
  )
}

type AppNavigatorProps = {
  adminNavigatorBadges?: AdminNavigatorBadges
  personType: PersonType
}

function AppNavigator({ adminNavigatorBadges, personType }: AppNavigatorProps) {
  const pathname = useTenantPathname()
  const [optimisticRoute, setOptimisticRoute] = useState<string | null>(null)

  useEffect(() => {
    if (optimisticRoute && pathname.startsWith(optimisticRoute.split("?")[0])) {
      setOptimisticRoute(null)
    }
  }, [pathname, optimisticRoute])

  return (
    <nav className="glass supports-backdrop-filter:[--glass-color:var(--foreground)] fixed bottom-4 left-1/2 z-20 flex -translate-x-1/2 gap-1.5 rounded-full p-1 shadow-lg">
      {NAVIGATOR_LINKS[personType].map((link) => {
        const baseRoute = link.route.split("?")[0]
        const isPending = optimisticRoute === link.route
        const isSelected = optimisticRoute ? isPending : pathname.startsWith(baseRoute)
        return (
          <AppNavigatorLink
            adminNavigatorBadges={adminNavigatorBadges}
            isPending={isPending}
            isSelected={isSelected}
            key={link.route}
            link={link}
            onNavigate={setOptimisticRoute}
          />
        )
      })}
    </nav>
  )
}

export { AppNavigator }
