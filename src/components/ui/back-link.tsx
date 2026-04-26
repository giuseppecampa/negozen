"use client"

import { Button } from "@/components/ui/button"
import { useRouter } from "@/i18n/navigation"

function BackLink(props: React.ComponentProps<typeof Button>) {
  const router = useRouter()
  return <Button onClick={router.back} type="button" {...props} />
}

export { BackLink }
