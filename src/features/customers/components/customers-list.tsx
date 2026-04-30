"use client"

import { MessageCircle } from "lucide-react"
import { useTranslations } from "next-intl"
import { useQueryStates } from "nuqs"
import { useMemo } from "react"

import { AppEmptyState } from "@/components/app/app-empty-state"
import { customersParsers } from "@/features/customers/parsers"
import { Customer } from "@/features/customers/types"
import { useScrollTopOnKeyChange } from "@/lib/hooks/use-scroll-top-on-key-change"

import { CustomerCard } from "./customer-card"

function CustomersList({ customers }: { customers: Customer[] }) {
  const t = useTranslations("features.customers.CustomersList")

  const [query] = useQueryStates(customersParsers)
  useScrollTopOnKeyChange(JSON.stringify(query))

  const filteredCustomers = useMemo(() => {
    const q = query.q.trim().toLowerCase()
    if (!q) return customers
    return customers.filter((row) =>
      [row.name, row.surname, row.businessName, row.phoneNumber]
        .filter(Boolean)
        .some((value) => value?.toLowerCase().includes(q))
    )
  }, [customers, query.q])

  return (
    <div className="flex grow flex-col gap-4 p-2">
      {filteredCustomers.length === 0 ? (
        <AppEmptyState icon={MessageCircle} title={t("noResults")} />
      ) : (
        <ol className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredCustomers.map((customer) => (
            <li className="contents" key={customer.id}>
              <CustomerCard customer={customer} />
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}

export { CustomersList }
