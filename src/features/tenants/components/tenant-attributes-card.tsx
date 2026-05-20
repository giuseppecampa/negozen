"use client"

import { useTranslations } from "next-intl"
import { useState, useTransition } from "react"
import { toast } from "sonner"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Text } from "@/components/ui/text"
import {
  ITEM_CORE_ATTRIBUTE_KEYS,
  ITEM_OPTIONAL_ATTRIBUTE_KEYS,
  ItemOptionalAttributeKey,
} from "@/features/items/constants"
import { setTenantEnabledAttribute } from "@/features/tenants/actions"
import { checkActionResult } from "@/utils/action.client.utils"

type TenantAttributesCardProps = {
  enabledAttributes: string[]
  tenantId: string
}

function TenantAttributesCard({ enabledAttributes, tenantId }: TenantAttributesCardProps) {
  const t = useTranslations("features.tenants.TenantAttributesCard")
  const tAttrs = useTranslations("features.items.ItemForm")

  const [enabledSet, setEnabledSet] = useState<Set<string>>(new Set(enabledAttributes))
  const [pendingKey, setPendingKey] = useState<null | string>(null)
  const [, startTransition] = useTransition()

  function handleToggle(key: ItemOptionalAttributeKey, next: boolean) {
    const prev = new Set(enabledSet)
    const optimistic = new Set(enabledSet)
    if (next) optimistic.add(key)
    else optimistic.delete(key)
    setEnabledSet(optimistic)
    setPendingKey(key)

    startTransition(async () => {
      try {
        const result = await setTenantEnabledAttribute(tenantId, key, next)
        checkActionResult(result)
      } catch (error) {
        setEnabledSet(prev)
        toast.error(error instanceof Error ? error.message : String(error))
      } finally {
        setPendingKey(null)
      }
    })
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
        <CardDescription>{t("description")}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {ITEM_CORE_ATTRIBUTE_KEYS.map((key) => (
          <div className="flex items-center gap-4" key={key}>
            <Switch checked disabled />
            <Text>{tAttrs(key)}</Text>
          </div>
        ))}
        {ITEM_OPTIONAL_ATTRIBUTE_KEYS.map((key) => (
          <div className="flex items-center gap-4" key={key}>
            <Switch
              checked={enabledSet.has(key)}
              disabled={pendingKey === key}
              onCheckedChange={(value) => handleToggle(key, value)}
            />
            <Text>{tAttrs(key)}</Text>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

export { TenantAttributesCard }
