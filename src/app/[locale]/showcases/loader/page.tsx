"use client"

import { ArrowRightIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Loader } from "@/components/ui/loader"
import { LoaderOverlay } from "@/components/ui/loader-overlay"
import useBoolean from "@/hooks/use-boolean"

export default function () {
  const [isLoadingOverlay, setIsLoadingOverlay] = useBoolean()
  const [isLoadingButton, setIsLoadingButton] = useBoolean()

  function simulateOverlayLoading() {
    setIsLoadingOverlay.on()
    setTimeout(setIsLoadingOverlay.off, 3000)
  }

  function simulateButtonLoading() {
    setIsLoadingButton.on()
    setTimeout(setIsLoadingButton.off, 3000)
  }

  return (
    <div className="flex flex-col flex-wrap gap-4 p-4">
      <div className="flex flex-wrap gap-2">
        <Loader />
        <Loader className="size-6" />
        <Loader className="size-8" />
        <Loader className="size-10" />
        <Loader className="size-12" />
      </div>
      <div className="flex flex-wrap gap-2">
        <Loader type="pro" />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={simulateOverlayLoading} variant="outline">
          {"Show overlay"}
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button disabled={isLoadingButton} onClick={simulateButtonLoading} variant="outline">
          {"Overlay inside button"}
          {isLoadingButton ? <Loader /> : <ArrowRightIcon />}
        </Button>
      </div>
      <LoaderOverlay isVisible={isLoadingOverlay} />
    </div>
  )
}
