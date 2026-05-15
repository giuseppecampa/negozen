import { PageShell } from "@/components/ui/page-shell"
import { AnalyticsDashboard } from "@/features/analytics/components/analytics-dashboard"
import { queryAnalytics } from "@/features/analytics/queries"

export default async function () {
  const analytics = await queryAnalytics()
  return (
    <PageShell offset="header-footer">
      <AnalyticsDashboard analytics={analytics} />
    </PageShell>
  )
}
