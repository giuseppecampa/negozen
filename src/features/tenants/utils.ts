import { redirect } from "@/i18n/navigation"

export function tenantRedirect({
  locale,
  path,
  slug,
}: {
  locale: string
  path: string
  slug: string
}) {
  redirect({ href: `/${slug}${path}`, locale })
}
