"use client"

import { Search } from "lucide-react"
import { useTranslations } from "next-intl"
import { useQueryStates } from "nuqs"

import { InputText } from "@/components/input/input-text"
import { customersParsers } from "@/features/customers/parsers"

function CustomersSearchCommand() {
  const t = useTranslations("features.customers.CustomersSearchCommand")
  const [{ q }, setSearchParams] = useQueryStates(customersParsers)
  return (
    <div className="contents">
      <InputText
        addons={[{ align: "inline-start", children: <Search className="size-4" /> }]}
        className="dark:**:data-[slot=input-group]:border-input dark:**:data-[slot=input-group]:bg-input/30 **:data-[slot=input-group]:border-border **:data-[slot=input-group]:bg-background **:data-[slot=input-group]:shadow-none"
        errors={null}
        label={null}
        onChangeValue={(value) => {
          const nextValue = typeof value === "function" ? value(q) : value
          setSearchParams({ q: nextValue || null })
        }}
        placeholder={t("placeholder")}
        value={q}
      />
    </div>
  )
}

export { CustomersSearchCommand }
