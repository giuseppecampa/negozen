import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/utils/tailwind.utils"

type AnalyticsChartCardProps = React.PropsWithChildren<{
  className?: string
  description: string
  title: string
}>

function AnalyticsChartCard({ children, className, description, title }: AnalyticsChartCardProps) {
  return (
    <Card className={cn("gap-4 py-5", className)}>
      <CardHeader className="gap-1 px-5 pb-0">
        <CardTitle className="text-base">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="px-2 pb-2 sm:px-5">{children}</CardContent>
    </Card>
  )
}

export { AnalyticsChartCard }
