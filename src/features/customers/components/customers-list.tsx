"use client"

import { MessageCircle, Search } from "lucide-react"
import { useTranslations } from "next-intl"
import { useMemo, useState } from "react"

import { InputText } from "@/components/input/input-text"
import { Text } from "@/components/ui/text"
import { CustomerCard } from "@/features/customers/components/customer-card"

import { Customer } from "../queries"

function CustomersList({ customers }: { customers: Customer[] }) {
  const t = useTranslations("features.customers.CustomersList")

  const [search, setSearch] = useState("")

  const filteredCustomers = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (query) {
      return customers.filter((row) =>
        [row.name, row.surname, row.businessName, row.phoneNumber]
          .filter(Boolean)
          .some((value) => value?.toLowerCase().includes(query))
      )
    }
    return customers
  }, [customers, search])

  return (
    <div className="flex w-7xl max-w-full grow flex-col gap-4 p-4">
      <InputText
        addons={[{ align: "inline-start", children: <Search className="size-4" /> }]}
        className="dark:**:data-[slot=input-group]:border-input dark:**:data-[slot=input-group]:bg-input/30 **:data-[slot=input-group]:border-border **:data-[slot=input-group]:bg-card **:data-[slot=input-group]:shadow-none"
        errors={null}
        label={null}
        onChangeValue={setSearch}
        placeholder={t("searchPlaceholder")}
        value={search}
      />
      {filteredCustomers.length === 0 ? (
        <div className="flex grow flex-col items-center justify-center gap-4">
          <MessageCircle className="text-muted-foreground size-10" />
          <Text tone="muted" variant="lead">
            {t("noResults")}
          </Text>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {filteredCustomers.map((customer) => (
            <CustomerCard customer={customer} key={customer.id} />
          ))}
        </div>
      )}
    </div>
  )
}

export { CustomersList }
