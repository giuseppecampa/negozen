import { Text } from "@/components/ui/text"
import { cn } from "@/utils/tailwind.utils"

type ItemDiscountBadgeProps = {
  className?: string
  discount: null | number
  size?: "lg" | "sm"
}

function ItemDiscountBadge({ className, discount, size = "sm" }: ItemDiscountBadgeProps) {
  if (discount) {
    return (
      <div
        className={cn(
          "bg-badge absolute top-0 right-0",
          { "p-1": size === "sm", "p-2": size === "lg" },
          className
        )}
      >
        <Text
          className="text-badge-foreground leading-none font-medium"
          variant={size === "lg" ? "lead" : "body"}
        >
          {`-${discount}%`}
        </Text>
      </div>
    )
  }
  return null
}

export { ItemDiscountBadge }
