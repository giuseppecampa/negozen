"use client"

import { Ellipsis, LogOut, Moon, Sun } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import { useTheme } from "next-themes"

import { authClient } from "@/clients/auth.client"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ROUTES, TENANT_ROUTES } from "@/constants/routes.constants"
import { useActionTransition } from "@/hooks/use-action-transition"

function AppHeaderDropdown({ slug }: { slug?: string }) {
  const locale = useLocale()
  const t = useTranslations("components.AppHeaderDropdown")
  const tActions = useTranslations("actions.access")
  const { resolvedTheme, setTheme } = useTheme()
  const { run } = useActionTransition()
  const isDark = resolvedTheme === "dark"

  function handleToggleTheme() {
    setTheme(isDark ? "light" : "dark")
  }

  function handleSignOut() {
    run(
      () =>
        authClient.signOut({
          fetchOptions: {
            onSuccess: () => {
              window.location.replace(
                slug ? `/${locale}/${slug}${TENANT_ROUTES.ANONYMOUS_HOME}` : ROUTES.HOME
              )
            },
          },
        }),
      {
        loading: tActions("signOutLoading"),
        redirect: true,
        success: "",
      }
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button className="bg-card" size="icon" variant="outline">
          <Ellipsis />
          <span className="sr-only">{t("triggerLabel")}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem className="cursor-pointer" onClick={handleToggleTheme}>
          {isDark ? <Sun /> : <Moon />}
          {isDark ? t("themeLight") : t("themeDark")}
        </DropdownMenuItem>
        <DropdownMenuItem className="cursor-pointer" onClick={handleSignOut} variant="destructive">
          <LogOut />
          {t("signOut")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export { AppHeaderDropdown }
