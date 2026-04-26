import { Dialog, DialogTitle } from "@/components/ui/dialog"
import { Loader } from "@/components/ui/loader"

function LoaderOverlay({ isVisible }: { isVisible?: boolean }) {
  return (
    <Dialog open={isVisible}>
      {isVisible && (
        <div className="bg-overlay fixed inset-0 z-50 flex items-center justify-center">
          <DialogTitle>
            <span className="sr-only">Loading</span>
          </DialogTitle>
          <Loader backgroundColor="bg-white" className="size-8" />
        </div>
      )}
    </Dialog>
  )
}

export { LoaderOverlay }
