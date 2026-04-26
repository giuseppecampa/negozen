"use client"

import { Eye } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { TenantMemberRole } from "@/generated/prisma/browser"

import { ItemCard } from "./item-card"

type ItemPreviewDialogProps = Pick<React.ComponentProps<typeof ItemCard>, "item" | "uploadedImage">

function ItemPreviewDialog({ item, uploadedImage }: ItemPreviewDialogProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className="fixed top-17 right-4 z-50 shadow-xl lg:hidden" size="sm">
          {"Anteprima"}
          <Eye />
        </Button>
      </DialogTrigger>
      <DialogContent
        className="flex w-fit flex-col justify-center gap-0 rounded-2xl p-1.5 pb-0"
        isOutsideClickAllowed
      >
        <DialogHeader hidden>
          <DialogTitle />
          <DialogDescription />
        </DialogHeader>
        <div className="mx-auto w-full max-w-60 min-w-60">
          <ItemCard item={item} role={TenantMemberRole.ADMIN} uploadedImage={uploadedImage} />
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button className="mx-auto" variant="ghost">
              {"Chiudi"}
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export { ItemPreviewDialog }
