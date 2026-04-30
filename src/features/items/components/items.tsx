import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { ItemsList } from "@/features/items/components/items-list"
import { PaginatedItems } from "@/features/items/types"
import { TenantMemberRole } from "@/generated/prisma/client"

function ItemCardSkeleton() {
  return (
    <Card className="relative w-full gap-0 overflow-hidden p-0">
      <Skeleton className="aspect-square w-full rounded-none" />
      <CardHeader className="grid-rows-none p-1.5 lg:p-2">
        <Skeleton className="h-4 w-full rounded-sm" />
        <Skeleton className="mt-1 h-4 w-3/5 rounded-sm" />
      </CardHeader>
      <CardContent className="mt-auto p-1.5 lg:p-2">
        <Skeleton className="h-4 w-12 rounded-sm" />
      </CardContent>
      <CardFooter className="justify-end gap-1.5 p-1.5 lg:p-2">
        <Skeleton className="size-8 rounded-full" />
      </CardFooter>
    </Card>
  )
}

function ItemsSkeleton() {
  return (
    <ul className="grid grid-cols-2 flex-col gap-2 p-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {Array.from({ length: 12 }).map((_, index) => (
        <li className="contents" key={index}>
          <ItemCardSkeleton />
        </li>
      ))}
    </ul>
  )
}

type ItemsProps = {
  items: PaginatedItems
  role: TenantMemberRole
}

function Items({ items, role }: ItemsProps) {
  return <ItemsList items={items} role={role} />
}

export { Items, ItemsSkeleton }
