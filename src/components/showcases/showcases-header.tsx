"use client"

import { ModeToggle } from "@/components/ui/mode-toggle"
import { SHOWCASES_ROUTES } from "@/constants/routes.constants"
import { usePathname } from "@/i18n/navigation"

function ShowcasesHeader(props: { title?: string }) {
  const pathname = usePathname()
  const title = SHOWCASES_ROUTES.find((route) => route.path === pathname)?.name
  return (
    <div className="h-header glass fixed top-0 z-40 flex w-full items-center gap-3 px-1.5">
      <h5 className="grow px-2 font-semibold">{title || props.title}</h5>
      <ModeToggle />
    </div>
  )
}

export { ShowcasesHeader }
