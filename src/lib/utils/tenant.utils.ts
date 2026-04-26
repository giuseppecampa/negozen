import { revalidatePath } from "next/cache"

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
  redirect({ href: `/negozen/${slug}${path}`, locale }) // TODO: remove "/negozen" for after project migration (negozen.it/[locale]/[tenant])
}

export function tenantRevalidatePath({ path, slug }: { path: string; slug: string }) {
  revalidatePath(`/negozen/${slug}${path}`) // TODO: remove "/negozen" for after project migration (negozen.it/[locale]/[tenant])
}
