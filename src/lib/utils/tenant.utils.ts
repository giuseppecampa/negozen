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
  redirect({ href: `/${slug}${path}`, locale })
}

export function tenantRevalidatePath({ path, slug }: { path: string; slug: string }) {
  revalidatePath(`/${slug}${path}`)
}
