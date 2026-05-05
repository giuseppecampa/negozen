import { Loader } from "@/components/ui/loader"
import { PageShell } from "@/components/ui/page-shell"

export default function () {
  return (
    <PageShell centered offset="header-footer">
      <Loader className="size-10" />
    </PageShell>
  )
}
