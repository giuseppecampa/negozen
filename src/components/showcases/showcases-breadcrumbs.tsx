"use client"

import { capitalize } from "lodash"
import { Fragment } from "react"

import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ROUTES } from "@/constants/routes.constants"
import { Link, usePathname } from "@/i18n/navigation"
import { routing } from "@/i18n/routing"
import { cn } from "@/utils/tailwind.utils"

function FirstBreadcrumb() {
  return (
    <>
      <BreadcrumbItem>
        <BreadcrumbLink asChild>
          <Link className={buttonVariants({ size: "bare", variant: "link" })} href={ROUTES.HOME}>
            {"Home"}
          </Link>
        </BreadcrumbLink>
      </BreadcrumbItem>
      <BreadcrumbSeparator />
    </>
  )
}

type LastBreadcrumbProps = {
  breadcrumbs: string[]
  pathname: string
}

function LastBreadcrumb({ breadcrumbs, pathname }: LastBreadcrumbProps) {
  return (
    <BreadcrumbItem>
      <BreadcrumbLink asChild>
        <Link
          className={buttonVariants({ size: "bare", variant: "linkHighlighted" })}
          href={pathname}
        >
          {capitalize(breadcrumbs.at(-1)?.replace(/-/g, " "))}
        </Link>
      </BreadcrumbLink>
    </BreadcrumbItem>
  )
}

type MiddleBreadcrumbsProps = {
  breadcrumbs: string[]
  middleBreadcrumbs: string[]
}

function CollapsedMiddleBreadcrumbs({ breadcrumbs, middleBreadcrumbs }: MiddleBreadcrumbsProps) {
  return (
    middleBreadcrumbs.length > 0 && (
      <>
        <BreadcrumbItem>
          <BreadcrumbPage>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="icon-2xs" variant="link">
                  <BreadcrumbEllipsis />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                {middleBreadcrumbs.map((breadcrumb, index) => (
                  <DropdownMenuItem asChild key={breadcrumb}>
                    <Link
                      className="cursor-pointer hover:underline"
                      href={`/${breadcrumbs.slice(0, index + 1).join("/")}`}
                    >
                      {capitalize(breadcrumb)}
                    </Link>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </BreadcrumbPage>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
      </>
    )
  )
}

function ExpandedMiddleBreadcrumbs({ breadcrumbs, middleBreadcrumbs }: MiddleBreadcrumbsProps) {
  return middleBreadcrumbs.map((breadcrumb, index) => (
    <Fragment key={index}>
      <BreadcrumbItem>
        <BreadcrumbLink asChild>
          <Link
            className={buttonVariants({ size: "bare", variant: "link" })}
            href={`/${breadcrumbs.slice(0, index + 1).join("/")}`}
          >
            {capitalize(breadcrumb)}
          </Link>
        </BreadcrumbLink>
      </BreadcrumbItem>
      <BreadcrumbSeparator />
    </Fragment>
  ))
}

function ShowcasesBreadcrumbs({ className, ...props }: React.ComponentProps<typeof Breadcrumb>) {
  const pathname = usePathname()

  const breadcrumbs = pathname
    .split("/")
    .filter((path) => path && !routing.locales.includes(path as never))

  const middleBreadcrumbs = breadcrumbs.slice(0, -1)

  return (
    <Breadcrumb className={cn("px-3.5 py-1.5", className)} {...props}>
      <BreadcrumbList className="flex md:hidden">
        <FirstBreadcrumb />
        <CollapsedMiddleBreadcrumbs
          breadcrumbs={breadcrumbs}
          middleBreadcrumbs={middleBreadcrumbs}
        />
        <LastBreadcrumb breadcrumbs={breadcrumbs} pathname={pathname} />
      </BreadcrumbList>
      <BreadcrumbList className="hidden md:flex">
        <FirstBreadcrumb />
        <ExpandedMiddleBreadcrumbs
          breadcrumbs={breadcrumbs}
          middleBreadcrumbs={middleBreadcrumbs}
        />
        <LastBreadcrumb breadcrumbs={breadcrumbs} pathname={pathname} />
      </BreadcrumbList>
    </Breadcrumb>
  )
}

export { ShowcasesBreadcrumbs }
