"use client"

import { useTranslations } from "next-intl"
import { createContext, useEffect, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { DialogOptions, registerDialog } from "@/services/dialog.service"

const DialogContext = createContext<{ openDialog: (options: DialogOptions) => void } | null>(null)

export default function DialogProvider() {
  const t = useTranslations()

  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const [dialog, setDialog] = useState<DialogOptions>()
  const [isOpen, setIsOpen] = useState(false)

  function translate(key?: string) {
    return key && t.has(key) ? t(key) : key
  }

  function openDialog(options: DialogOptions) {
    clearTimeout(closeTimer.current)
    setDialog(options)
    setIsOpen(true)
  }

  function closeDialog(value: boolean) {
    dialog?.resolve(value)
    setIsOpen(false)
    closeTimer.current = setTimeout(() => setDialog(undefined), 250)
  }

  useEffect(() => {
    registerDialog(openDialog)
    return () => clearTimeout(closeTimer.current)
  }, [])

  return (
    <DialogContext.Provider value={{ openDialog }}>
      <Dialog
        key={dialog?.id}
        onOpenChange={(open) => !open && isOpen && closeDialog(false)}
        open={!!dialog && isOpen}
      >
        <DialogContent className="gap-8 sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{translate(dialog?.title)}</DialogTitle>
            <DialogDescription className="text-base">
              {translate(dialog?.description)}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            {dialog?.titleCancel && (
              <DialogClose asChild>
                <Button className="grow" onClick={() => closeDialog(false)} variant="outline">
                  {translate(dialog.titleCancel)}
                </Button>
              </DialogClose>
            )}
            {dialog?.titleConfirm && (
              <DialogClose asChild>
                <Button className="grow" onClick={() => closeDialog(true)}>
                  {translate(dialog.titleConfirm)}
                </Button>
              </DialogClose>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DialogContext.Provider>
  )
}
