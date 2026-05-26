import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

function OrderCardSkeleton({ variant }: { variant: "admin" | "customer" }) {
  return (
    <Card className="gap-3 py-3">
      <CardHeader className="flex flex-col gap-3 px-3">
        <div className="flex w-full items-start justify-between gap-2">
          <Skeleton className="h-5 w-44" />
          <Skeleton className="h-6 w-24 shrink-0 rounded-full" />
        </div>
        {variant === "admin" && (
          <div className="flex w-full items-center gap-3">
            <Skeleton className="size-11 shrink-0 rounded-full sm:size-9" />
            <Skeleton className="size-11 shrink-0 rounded-full sm:size-9" />
            <Skeleton className="h-5 max-w-[180px] flex-1" />
          </div>
        )}
      </CardHeader>
      <CardContent className="flex flex-col gap-2 px-3">
        <div className="flex items-center justify-between gap-2">
          <Skeleton className="h-11 w-36 rounded-md sm:h-8" />
          <Skeleton className="h-11 w-32 rounded-md sm:h-8" />
        </div>
        <div className="border-t" />
        <Skeleton className="h-4 w-28 self-end py-2" />
      </CardContent>
      <CardFooter className="mt-auto justify-end px-3">
        {variant === "admin" ? (
          <div className="flex w-full grow justify-between gap-2">
            <Skeleton className="h-11 flex-1 rounded-md sm:h-8" />
            <Skeleton className="h-11 flex-1 rounded-md sm:h-8" />
          </div>
        ) : (
          <Skeleton className="h-11 w-36 rounded-md sm:ml-auto sm:h-8" />
        )}
      </CardFooter>
    </Card>
  )
}

function OrdersSkeleton({ variant = "admin" }: { variant?: "admin" | "customer" }) {
  return (
    <div className="flex grow flex-col gap-4 p-2">
      <ol className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <li className="contents" key={index}>
            <OrderCardSkeleton variant={variant} />
          </li>
        ))}
      </ol>
      <div className="flex items-center justify-end gap-2 p-2">
        <Skeleton className="mr-2 hidden h-4 w-28 sm:block" />
        <Skeleton className="size-9 rounded-md" />
        <Skeleton className="size-9 rounded-md" />
        <Skeleton className="size-9 rounded-md" />
        <Skeleton className="size-9 rounded-md" />
      </div>
    </div>
  )
}

export { OrdersSkeleton }
