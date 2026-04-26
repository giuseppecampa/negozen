"use client"

import { Circle, Power } from "lucide-react"
import { useTransition } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { dialog } from "@/services/dialog.service"
import { cn } from "@/utils/tailwind.utils"

import { setTenantIsActive } from "../actions"

type TenantActiveToggleProps = {
  isActive: boolean
  tenantId: string
}

export function TenantActiveToggle({ isActive, tenantId }: TenantActiveToggleProps) {
  const [isPending, startTransition] = useTransition()

  async function handleClick() {
    const confirmed = await dialog.confirm({
      description: isActive
        ? "Il tenant verrà disattivato e non sarà più accessibile."
        : "Il tenant verrà attivato e sarà accessibile.",
      title: isActive ? "Disattivare il tenant?" : "Attivare il tenant?",
    })
    if (confirmed) {
      startTransition(async () => {
        const result = await setTenantIsActive(tenantId, !isActive)
        if (result?.error) {
          toast.error(result.error)
        } else {
          toast.success(isActive ? "Tenant disattivato" : "Tenant attivato")
        }
      })
    }
  }

  return (
    <Button
      className={cn(isActive ? "text-success" : "text-muted-foreground")}
      disabled={isPending}
      onClick={handleClick}
      size="icon"
      variant="outline"
    >
      {isActive ? <Circle fill="currentColor" /> : <Power />}
    </Button>
  )
}
