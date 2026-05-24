import { Loader } from "@/components/ui/loader"

function LoaderOverlay() {
  return (
    <div className="bg-overlay fixed inset-0 z-50 flex items-center justify-center">
      <Loader backgroundColor="bg-white" className="size-8" />
    </div>
  )
}

export { LoaderOverlay }
