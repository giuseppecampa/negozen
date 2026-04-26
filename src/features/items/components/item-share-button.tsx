"use client"

import { LinkIcon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"

function ItemShareButton() {
  function copyLink() {
    navigator.clipboard.writeText(window.location.href)
    toast.success("Link copiato negli appunti")
  }
  return (
    <Button className="w-fit" onClick={copyLink} variant="outline">
      {"Copia link"}
      <LinkIcon className="size-4" />
    </Button>
  )
}

export { ItemShareButton }
