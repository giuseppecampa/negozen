"use client"

import { toast } from "sonner"

import { Button } from "@/components/ui/button"

export default function () {
  function showDefaultToast() {
    toast("Event has been created", {
      description: new Date().toDateString(),
    })
  }

  function showSuccessToast() {
    toast.success("Event has been created", {
      description: new Date().toDateString(),
    })
  }

  function showErrorToast() {
    toast.error("Failed to create event", {
      description: new Date().toDateString(),
    })
  }

  function showInfoToast() {
    toast.info("Information about the event", {
      description: new Date().toDateString(),
    })
  }

  function showPromiseSuccessToast() {
    toast.promise(new Promise((resolve) => setTimeout(resolve, 3000)), {
      error: "Event has been created",
      loading: "Uploading event...",
      success: "Event has been created",
    })
  }

  function showPromiseErrorToast() {
    toast.promise(new Promise((_, reject) => setTimeout(reject, 3000)), {
      error: "Failed to create event",
      loading: "Uploading event...",
      success: "Event has been created",
    })
  }

  return (
    <div className="mx-auto flex max-w-full flex-wrap items-center justify-center gap-4 p-4">
      <Button onClick={showDefaultToast} variant="outline">
        {"Default"}
      </Button>
      <Button onClick={showSuccessToast} variant="outline">
        {"Success"}
      </Button>
      <Button onClick={showErrorToast} variant="outline">
        {"Error"}
      </Button>
      <Button onClick={showInfoToast} variant="outline">
        {"Info"}
      </Button>
      <Button onClick={showPromiseSuccessToast} variant="outline">
        {"Promise Success"}
      </Button>
      <Button onClick={showPromiseErrorToast} variant="outline">
        {"Promise Error"}
      </Button>
    </div>
  )
}
