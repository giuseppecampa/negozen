"use client"

import { Search } from "lucide-react"
import { useTranslations } from "next-intl"
import { useQueryStates } from "nuqs"
import { useEffect, useState } from "react"

import { InputAutocomplete } from "@/components/input/input-autocomplete"
import { InputOption } from "@/components/input/types"
import { TAGS } from "@/constants/tag.constants"
import { ordersParsers } from "@/features/orders/parsers"
import useQueryData from "@/hooks/use-query-data"

function OrdersSearchCommand({ tenantId }: { tenantId: string }) {
  const t = useTranslations("features.orders.OrdersSearchCommand")
  const [searchParams, setSearchParams] = useQueryStates(ordersParsers)

  const { data: suggestions = [], isDataFetching } = useQueryData<InputOption[]>([
    TAGS.TENANT_ORDER_SUGGESTIONS(tenantId),
  ])
  const [query, setQuery] = useState(searchParams.q)

  useEffect(() => {
    setQuery(searchParams.q)
  }, [searchParams.q])

  return (
    <div className="contents">
      <InputAutocomplete
        addons={[{ align: "inline-start", children: <Search /> }]}
        className="dark:**:data-[slot=input-group]:border-input dark:**:data-[slot=input-group]:bg-input/30 **:data-[slot=input-group]:border-border **:data-[slot=input-group]:bg-card **:data-[slot=input-group]:shadow-none"
        enterKeyHint="search"
        errors={null}
        isFetching={isDataFetching}
        label={null}
        onChangeValue={(q) => {
          setQuery(q)
          if (!q) {
            setSearchParams({ pageIndex: null, q: null })
          }
        }}
        onSubmit={(q) => {
          if (q) {
            setSearchParams({ pageIndex: null, q }, { history: "push" })
          }
        }}
        placeholder={t("placeholder")}
        suggestions={suggestions}
        value={query}
      />
    </div>
  )
}

export { OrdersSearchCommand }
