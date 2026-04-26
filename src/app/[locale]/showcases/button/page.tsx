import { ArrowLeft, ArrowRight, ArrowUp } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { ROUTES } from "@/constants/routes.constants"
import { Link } from "@/i18n/navigation"

export default function () {
  return (
    <div className="flex grow flex-col">
      <div className="flex flex-col flex-wrap gap-3 p-3">
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="default">{"default"}</Button>
          <Button variant="destructive">{"destructive"}</Button>
          <Button variant="ghost">{"ghost"}</Button>
          <Button variant="link">{"link"}</Button>
          <Button variant="linkHighlighted">{"linkHighlighted"}</Button>
          <Button variant="outline">{"outline"}</Button>
          <Button variant="secondary">{"secondary"}</Button>
          <Button variant="highlighted">{"highlighted"}</Button>
          <Button variant="success">{"success"}</Button>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button size="bare">{"size bare"}</Button>
          <Button size="xs">
            {"size xs"}
            <ArrowRight />
          </Button>
          <Button size="sm">
            {"size sm"}
            <ArrowRight />
          </Button>
          <Button size="default">
            {"size default"}
            <ArrowRight />
          </Button>
          <Button size="lg">
            {"size lg"}
            <ArrowRight />
          </Button>
          <Button size="icon-2xs">
            <ArrowUp />
          </Button>
          <Button size="icon-xs">
            <ArrowUp />
          </Button>
          <Button size="icon-sm">
            <ArrowUp />
          </Button>
          <Button size="icon">
            <ArrowUp />
          </Button>
          <Button size="icon-lg">
            <ArrowUp />
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button disabled variant="default">
            {"disabled default"}
          </Button>
          <Button disabled variant="destructive">
            {"disabled destructive"}
          </Button>
          <Button disabled variant="ghost">
            {"disabled ghost"}
          </Button>
          <Button disabled variant="link">
            {"disabled link"}
          </Button>
          <Button disabled variant="linkHighlighted">
            {"disabled linkHighlighted"}
          </Button>
          <Button disabled variant="outline">
            {"disabled outline"}
          </Button>
          <Button disabled variant="secondary">
            {"disabled secondary"}
          </Button>
          <Button disabled variant="highlighted">
            {"disabled highlighted"}
          </Button>
          <Button disabled variant="success">
            {"disabled success"}
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button>
            <ArrowLeft />
            {"button with left icon"}
          </Button>
          <Button>
            {"button with right icon"}
            <ArrowRight />
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link className={buttonVariants({ size: "bare", variant: "link" })} href={ROUTES.HOME}>
            {"button as link"}
          </Link>
          <Link
            className={buttonVariants({ size: "bare", variant: "linkHighlighted" })}
            href={ROUTES.HOME}
          >
            {"button as linkHighlighted"}
          </Link>
        </div>
      </div>
    </div>
  )
}
