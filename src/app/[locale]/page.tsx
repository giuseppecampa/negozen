import Image from "next/image"

import { buttonVariants } from "@/components/ui/button"
import { ROUTES } from "@/constants/routes.constants"
import { Link } from "@/i18n/navigation"

export default function () {
  return (
    <div className="bg-background flex h-svh flex-col items-center justify-center gap-8">
      <Link
        className="flex items-center gap-2 hover:underline hover:underline-offset-4"
        href={ROUTES.SHOWCASES}
      >
        <Image
          alt="GC"
          className="cursor-pointer self-center transition-transform duration-300 hover:scale-110"
          height={64}
          priority
          src="/images/gc.svg"
          width={64}
        />
      </Link>
      <div className="absolute right-8 bottom-8 flex items-center gap-4">
        <Link className={buttonVariants({ variant: "outline" })} href={ROUTES.NEGOZEN_HOME}>
          {"Negozen"}
        </Link>
      </div>
    </div>
  )
}
