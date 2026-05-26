import { Text } from "@/components/ui/text"
import { cn } from "@/utils/tailwind.utils"

type ItemDiscountBadgeProps = {
  className?: string
  discount: null | number
  size?: "lg" | "sm"
}

function ItemDiscountBadge({ className, discount, size = "sm" }: ItemDiscountBadgeProps) {
  if (!discount) return null
  return (
    <div
      className={cn(
        "bg-badge text-badge-foreground absolute top-1 right-1 flex items-center gap-1 rounded-full shadow-md",
        size === "lg" ? "px-3 py-1.5" : "px-2 py-1",
        className
      )}
    >
      <Text
        as="span"
        className="leading-none font-semibold tracking-wide"
        variant={size === "lg" ? "body" : "helper"}
      >
        {`-${discount}%`}
      </Text>
    </div>
  )
}

export { ItemDiscountBadge }
