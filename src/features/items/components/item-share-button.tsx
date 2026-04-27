"use client"

import { LinkIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"

function ItemShareButton() {
  const t = useTranslations("features.items.ItemShareButton")
  const tActions = useTranslations("actions.items")
  function copyLink() {
    navigator.clipboard.writeText(`${window.location.href}?welcome=1`)
    toast.success(tActions("linkCopied"))
  }
  return (
    <Button className="w-fit" onClick={copyLink} variant="outline">
      {t("copyLink")}
      <LinkIcon className="size-4" />
    </Button>
  )
}

export { ItemShareButton }
