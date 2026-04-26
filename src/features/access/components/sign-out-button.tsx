"use client"

import { LogOut } from "lucide-react"
import { useLocale } from "next-intl"
import { toast } from "sonner"

import { authClient } from "@/clients/auth.client"
import { Button } from "@/components/ui/button"
import { ROUTES, TENANT_ROUTES } from "@/constants/routes.constants"

function SignOutButton({ slug }: { slug?: string }) {
  const locale = useLocale()

  function handleSignOut() {
    toast.promise(
      authClient
        .signOut({
          fetchOptions: {
            onSuccess: () => {
              window.location.replace(
                slug
                  ? `/${locale}/negozen/${slug}${TENANT_ROUTES.ANONYMOUS_HOME}` // TODO: remove "/negozen" for after project migration (negozen.it/[locale]/[tenant])
                  : ROUTES.NEGOZEN_HOME
              )
            },
          },
        })
        .catch(() => {}),
      { loading: "Disconnessione in corso..." }
    )
  }

  return (
    <Button onClick={handleSignOut} size="icon" variant="destructive">
      <LogOut />
    </Button>
  )
}

export { SignOutButton }
