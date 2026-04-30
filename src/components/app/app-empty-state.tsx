import { LucideIcon } from "lucide-react"

import { Text } from "@/components/ui/text"
import { cn } from "@/utils/tailwind.utils"

type EmptyStateProps = {
  action?: React.ReactNode
  className?: string
  description?: string
  icon: LucideIcon
  title: string
}

function AppEmptyState({ action, className, description, icon: Icon, title }: EmptyStateProps) {
  return (
    <div
      className={cn("flex grow flex-col items-center justify-center gap-4 text-center", className)}
    >
      <Icon className="text-muted-foreground size-10" />
      <Text tone="muted" variant="lead">
        {title}
      </Text>
      {description && (
        <Text tone="muted" variant="info">
          {description}
        </Text>
      )}
      {action}
    </div>
  )
}

export { AppEmptyState }
