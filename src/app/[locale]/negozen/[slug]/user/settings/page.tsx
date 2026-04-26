import { PageShell } from "@/components/ui/page-shell"
import { CustomerProfileForm } from "@/features/access/components/customer-profile-form"
import { getUser } from "@/features/access/queries"
import { queryTenantMember } from "@/features/tenants/queries"
import { User } from "@/generated/prisma/client"

export default async function () {
  const [user, tenantMember] = await Promise.all([getUser(), queryTenantMember()])

  if (user) {
    return (
      <PageShell centered className="p-2" offset="header-footer">
        <div className="flex w-full flex-col items-center justify-center gap-8 lg:flex-row lg:items-stretch">
          <CustomerProfileForm tenantMember={tenantMember} user={user as User} />
        </div>
      </PageShell>
    )
  }

  return null
}
