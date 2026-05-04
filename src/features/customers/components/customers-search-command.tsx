"use client"

import { Search } from "lucide-react"
import { useTranslations } from "next-intl"
import { useQueryStates } from "nuqs"

import { InputText } from "@/components/input/input-text"
import { inputGroupToolbarClassName } from "@/components/ui/input-group"
import { customersParsers } from "@/features/customers/parsers"

function CustomersSearchCommand() {
  const t = useTranslations("features.customers.CustomersSearchCommand")
  const [{ q }, setSearchParams] = useQueryStates(customersParsers)
  return (
    <InputText
      addons={[{ align: "inline-start", children: <Search className="size-4" /> }]}
      className={inputGroupToolbarClassName}
      errors={null}
      label={null}
      onChangeValue={(value) => {
        const nextValue = typeof value === "function" ? value(q) : value
        setSearchParams({ q: nextValue || null })
      }}
      placeholder={t("placeholder")}
      value={q}
    />
  )
}

export { CustomersSearchCommand }
