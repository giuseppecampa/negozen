import { cn } from "@/utils/tailwind.utils"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("bg-accent loading-skeleton rounded-md", className)}
      data-slot="skeleton"
      {...props}
    />
  )
}

export { Skeleton }
