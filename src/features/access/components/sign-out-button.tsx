"use client"

import { LogOut } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import { toast } from "sonner"

import { authClient } from "@/clients/auth.client"
import { Button } from "@/components/ui/button"
import { ROUTES, TENANT_ROUTES } from "@/constants/routes.constants"

function SignOutButton({ slug }: { slug?: string }) {
  const locale = useLocale()
  const tActions = useTranslations("actions.access")

  function handleSignOut() {
    toast.promise(
      authClient
        .signOut({
          fetchOptions: {
            onSuccess: () => {
              window.location.replace(
                slug ? `/${locale}/${slug}${TENANT_ROUTES.ANONYMOUS_HOME}` : ROUTES.HOME
              )
            },
          },
        })
        .catch(() => {}),
      { loading: tActions("signOutLoading") }
    )
  }

  return (
    <Button onClick={handleSignOut} size="icon" variant="destructive">
      <LogOut />
    </Button>
  )
}

export { SignOutButton }
