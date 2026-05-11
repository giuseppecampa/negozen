"use client"

import { RefreshCw } from "lucide-react"
import { useTranslations } from "next-intl"
import { Dispatch, SetStateAction, useState } from "react"
import { toast } from "sonner"

import { InputText } from "@/components/input/input-text"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Heading } from "@/components/ui/heading"
import { revalidateTenantTag, RevalidateTenantTagInput } from "@/features/cache/actions"
import { Tenant } from "@/generated/prisma/browser"
import { overlay } from "@/services/overlay.service"
import { checkActionResult } from "@/utils/action.client.utils"

type TagSpec = {
  buildInput: (
    tenant: Tenant,
    extras: { itemId: string; userId: string }
  ) => RevalidateTenantTagInput
  needs?: "itemId" | "userId"
  tag: RevalidateTenantTagInput["tag"]
}

const TAG_SPECS: TagSpec[] = [
  {
    buildInput: () => ({ tag: "TENANTS" }),
    tag: "TENANTS",
  },
  {
    buildInput: (t) => ({ slug: t.slug, tag: "TENANT" }),
    tag: "TENANT",
  },
  {
    buildInput: (t) => ({ tag: "ITEMS", tenantId: t.id }),
    tag: "ITEMS",
  },
  {
    buildInput: (t, e) => ({ itemId: e.itemId, tag: "ITEM", tenantId: t.id }),
    needs: "itemId",
    tag: "ITEM",
  },
  {
    buildInput: (t) => ({ tag: "ITEM_BRANDS", tenantId: t.id }),
    tag: "ITEM_BRANDS",
  },
  {
    buildInput: (t) => ({ tag: "ITEM_CATEGORIES", tenantId: t.id }),
    tag: "ITEM_CATEGORIES",
  },
  {
    buildInput: (t) => ({ tag: "ITEM_FILTERS", tenantId: t.id }),
    tag: "ITEM_FILTERS",
  },
  {
    buildInput: (t) => ({ tag: "ITEM_SUGGESTIONS", tenantId: t.id }),
    tag: "ITEM_SUGGESTIONS",
  },
  {
    buildInput: (t) => ({ tag: "ORDERS", tenantId: t.id }),
    tag: "ORDERS",
  },
  {
    buildInput: (t) => ({ tag: "ORDER_SUGGESTIONS", tenantId: t.id }),
    tag: "ORDER_SUGGESTIONS",
  },
  {
    buildInput: (t, e) => ({ tag: "CUSTOMER_ORDERS", tenantId: t.id, userId: e.userId }),
    needs: "userId",
    tag: "CUSTOMER_ORDERS",
  },
  {
    buildInput: (t) => ({ tag: "TENANT_CUSTOMERS", tenantId: t.id }),
    tag: "TENANT_CUSTOMERS",
  },
  {
    buildInput: (t, e) => ({ tag: "TENANT_MEMBER", tenantId: t.id, userId: e.userId }),
    needs: "userId",
    tag: "TENANT_MEMBER",
  },
]

function TagCard({ spec, tenant }: { spec: TagSpec; tenant: Tenant }) {
  const t = useTranslations("pages.OwnerTenantCache")
  const tActions = useTranslations("actions.cache")
  const [itemId, setItemId] = useState("")
  const [userId, setUserId] = useState("")

  const inputLabels: Record<NonNullable<TagSpec["needs"]>, string> = {
    itemId: t("itemIdLabel"),
    userId: t("userIdLabel"),
  }

  const fields: Record<
    NonNullable<TagSpec["needs"]>,
    { onChange: Dispatch<SetStateAction<string>>; value: string }
  > = {
    itemId: { onChange: setItemId, value: itemId },
    userId: { onChange: setUserId, value: userId },
  }

  const { activeField, isSubmitDisabled } = spec.needs
    ? { activeField: fields[spec.needs], isSubmitDisabled: !fields[spec.needs].value.trim() }
    : { activeField: null, isSubmitDisabled: false }

  function handleClick() {
    overlay.run(() => {
      toast.promise(
        async function () {
          return await revalidateTenantTag(
            spec.buildInput(tenant, { itemId: itemId.trim(), userId: userId.trim() })
          )
        },
        {
          error: (error: Error) => error.message,
          loading: tActions("tagInvalidateLoading"),
          success: (result) => {
            checkActionResult(result)
            return result.success
          },
        }
      )
    })
  }

  return (
    <Card className="w-full py-3">
      <CardHeader className="gap-0 px-3">
        <CardTitle className="font-mono text-sm">{spec.tag}</CardTitle>
      </CardHeader>
      {spec.needs && activeField && (
        <CardContent className="flex flex-col gap-3 px-3">
          <InputText
            errors={null}
            label={inputLabels[spec.needs]}
            onChangeValue={activeField.onChange}
            placeholder={t("idPlaceholder")}
            value={activeField.value}
          />
        </CardContent>
      )}
      <CardFooter className="mt-auto justify-end px-3">
        <Button
          className="gap-2 self-end"
          disabled={isSubmitDisabled}
          onClick={handleClick}
          size="sm"
        >
          <RefreshCw />
          {t("invalidate")}
        </Button>
      </CardFooter>
    </Card>
  )
}

export default function ({ tenant }: { tenant: Tenant }) {
  const t = useTranslations("pages.OwnerTenantCache")
  return (
    <div className="flex flex-col gap-4 p-3">
      <Heading as="h1">{t("title", { tenantName: tenant.name })}</Heading>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {TAG_SPECS.map((spec) => (
          <TagCard key={spec.tag} spec={spec} tenant={tenant} />
        ))}
      </div>
    </div>
  )
}
