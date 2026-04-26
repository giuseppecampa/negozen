"use client"

import { User } from "better-auth"
import { ArrowLeft } from "lucide-react"
import Image from "next/image"

import { BackLink } from "@/components/ui/back-link"
import { ModeToggle } from "@/components/ui/mode-toggle"
import { Text } from "@/components/ui/text"
import { SignOutButton } from "@/features/access/components/sign-out-button"
import { ItemsFiltersDrawerTrigger } from "@/features/items/components/items-filters-drawer"
import { ItemsSearchCommand } from "@/features/items/components/items-search-command"
import { ItemsSortingDropdown } from "@/features/items/components/items-sorting-dropdown"
import { Tenant } from "@/generated/prisma/browser"
import { cn } from "@/utils/tailwind.utils"

type AppHeaderProps = {
  tenant?: Tenant
  user?: User
  withBack: boolean
  withDoubleHeader: boolean
}

function AppHeader({ tenant, user, withBack, withDoubleHeader }: AppHeaderProps) {
  return (
    <header className="glass fixed top-0 z-40 w-full gap-1">
      <div className="h-header flex items-center justify-between gap-3 p-2">
        <BackLink
          className={cn(
            "overflow-hidden transition-all duration-300 ease-in-out",
            withBack ? "w-9 opacity-100" : "-ml-3 w-0 opacity-0"
          )}
          size="icon"
          variant="ghost"
        >
          <ArrowLeft className="size-5" />
        </BackLink>
        {tenant && (
          <>
            <Image
              alt="Logo"
              className="bg-background flex size-9 items-center justify-center rounded-md border"
              height={36}
              src={tenant.logoUrl}
              width={36}
            />
            <Text className="grow">{tenant.name}</Text>
          </>
        )}
        {!!user && <SignOutButton slug={tenant?.slug} />}
        <ModeToggle />
      </div>
      {withDoubleHeader && tenant && (
        <div className="h-header flex items-center justify-between gap-3 p-2">
          <ItemsFiltersDrawerTrigger />
          <ItemsSearchCommand tenantId={tenant.id} />
          <ItemsSortingDropdown />
        </div>
      )}
    </header>
  )
}

export { AppHeader }
