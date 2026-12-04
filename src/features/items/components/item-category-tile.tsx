import { ChevronRight } from "lucide-react"

import { Text } from "@/components/ui/text"
import { TenantLink } from "@/i18n/tenant-navigation"

const ITEM_CATEGORY_TILE_COLORS = [1, 2, 3, 4, 5, 6, 7].map((n) => `var(--category-tile-${n})`)

type ItemCategoryTileProps = {
  countLabel: string
  href: string
  index: number
  name: string
}

function ItemCategoryTile({ countLabel, href, index, name }: ItemCategoryTileProps) {
  return (
    <TenantLink
      className="group focus-visible:ring-ring/50 relative isolate flex h-full items-center gap-3 overflow-hidden rounded-2xl border border-white/80 p-4 shadow-(--tile)/10 shadow-lg ring-1 ring-(--tile)/15 transition-[translate,box-shadow] outline-none hover:-translate-y-0.5 hover:shadow-(--tile)/25 hover:shadow-xl focus-visible:ring-[3px] dark:border-white/10"
      href={href}
      style={
        {
          "--tile": ITEM_CATEGORY_TILE_COLORS[index % ITEM_CATEGORY_TILE_COLORS.length],
        } as React.CSSProperties
      }
    >
      <span
        aria-hidden
        className="absolute -top-10 -right-8 -z-20 size-28 rounded-full bg-(--tile) opacity-35 blur-2xl transition-transform duration-500 group-hover:scale-125 dark:opacity-45"
      />
      <span
        aria-hidden
        className="absolute -bottom-12 -left-6 -z-20 size-24 rounded-full bg-(--tile) opacity-20 blur-2xl transition-transform duration-500 group-hover:scale-125 dark:opacity-25"
      />
      <span
        aria-hidden
        className="absolute inset-0 -z-10 bg-linear-to-br from-white/75 via-white/45 to-white/25 backdrop-blur-xl dark:from-white/10 dark:via-white/5 dark:to-transparent"
      />
      <span
        aria-hidden
        className="absolute inset-x-4 top-0 h-px bg-linear-to-r from-transparent via-white to-transparent dark:via-white/30"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <Text as="span" className="line-clamp-2 leading-tight font-semibold">
          {name}
        </Text>
        <Text as="span" tone="muted" variant="helper">
          {countLabel}
        </Text>
      </div>
      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-(--tile)/15 text-(--tile) shadow-(--tile)/20 shadow-sm ring-1 ring-white/70 backdrop-blur-md transition-transform ring-inset group-hover:translate-x-0.5 dark:ring-white/10">
        <ChevronRight className="size-4" />
      </span>
    </TenantLink>
  )
}

export { ItemCategoryTile }
