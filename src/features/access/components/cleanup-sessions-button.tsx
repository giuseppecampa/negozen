"use client"

import { Trash2 } from "lucide-react"
import { useTranslations } from "next-intl"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { deleteExpiredSessions } from "@/features/access/actions"
import { overlay } from "@/services/overlay.service"
import { checkActionResult } from "@/utils/action.client.utils"

function CleanupSessionsButton() {
  const t = useTranslations("pages.OwnerTenants")
  const tActions = useTranslations("actions.access")

  function handleClick() {
    overlay.run(() => {
      toast.promise(deleteExpiredSessions, {
        error: (error: Error) => error.message,
        loading: tActions("expiredSessionsDeleteLoading"),
        success: (result) => {
          checkActionResult(result)
          return result.success
        },
      })
    })
  }

  return (
    <Button onClick={handleClick} variant="destructive">
      <Trash2 />
      {t("deleteExpiredSessions")}
    </Button>
  )
}

export { CleanupSessionsButton }
