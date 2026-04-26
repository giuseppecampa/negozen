import Image from "next/image"

import { buttonVariants } from "@/components/ui/button"
import { ROUTES, SHOWCASES_ROUTES } from "@/constants/routes.constants"
import { Link } from "@/i18n/navigation"

export default function () {
  return (
    <div className="mx-auto p-4">
      <div className="grid grid-cols-2 gap-4 sm:gap-6">
        {SHOWCASES_ROUTES.map((route) => (
          <Link
            className={buttonVariants({ variant: "outline" })}
            href={route.path}
            key={route.path}
          >
            {route.name}
          </Link>
        ))}
      </div>
      <Link
        className="flex items-center gap-2 hover:underline hover:underline-offset-4"
        href={ROUTES.SHOWCASES_POKEDEX}
      >
        <Image
          alt="Pokedex"
          className="absolute right-4 bottom-4 cursor-pointer transition-transform duration-300 hover:scale-110"
          height={64}
          priority
          src="https://raw.githubusercontent.com/fanzeyi/pokemon.json/refs/heads/master/images/025.png"
          width={64}
        />
      </Link>
    </div>
  )
}
