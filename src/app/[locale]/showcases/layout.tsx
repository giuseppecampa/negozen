import { ShowcasesBreadcrumbs } from "@/components/showcases/showcases-breadcrumbs"
import { ShowcasesHeader } from "@/components/showcases/showcases-header"
import { LayoutProps } from "@/lib/types"

export default async function ({ children }: LayoutProps) {
  return (
    <>
      <ShowcasesHeader title="Showcases" />
      <div className="pt-header flex h-dvh flex-col">
        <ShowcasesBreadcrumbs />
        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      </div>
    </>
  )
}
