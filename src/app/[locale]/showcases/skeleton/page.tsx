import { Skeleton } from "@/components/ui/skeleton"

export default function () {
  return (
    <div className="flex flex-col gap-3 p-4">
      <div className="flex gap-3">
        <Skeleton className="h-20 w-1/3" />
        <Skeleton className="h-20 w-2/3" />
      </div>
      <Skeleton className="h-10" />
      <div className="flex gap-3">
        <Skeleton className="size-10 rounded-full" />
        <Skeleton className="h-10 grow" />
      </div>
      <div className="flex gap-3">
        <Skeleton className="h-20 w-2/3" />
        <Skeleton className="h-20 w-1/3" />
      </div>
      <Skeleton className="h-10" />
    </div>
  )
}
