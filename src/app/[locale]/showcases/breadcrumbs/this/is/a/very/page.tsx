import { ChevronRight, ChevronsRight } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { Heading } from "@/components/ui/heading"
import { Link } from "@/i18n/navigation"

export default function () {
  return (
    <div className="mx-auto flex max-w-full flex-col flex-wrap items-center justify-center gap-8 p-8">
      <Heading as="h1">{"Breadcrumbs: This is a very"}</Heading>
      <div className="flex flex-wrap items-center gap-4">
        <Link className={buttonVariants()} href={"/showcases/breadcrumbs/this/is/a/very/long"}>
          {"Next"}
          <ChevronRight />
        </Link>
        <Link
          className={buttonVariants({ variant: "outline" })}
          href={"/showcases/breadcrumbs/this/is/a/very/long/breadcrumb"}
        >
          {"Final"}
          <ChevronsRight />
        </Link>
      </div>
    </div>
  )
}
