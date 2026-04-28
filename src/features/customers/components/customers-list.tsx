"use client"

import { MessageCircle } from "lucide-react"
import { useTranslations } from "next-intl"
import { useQueryStates } from "nuqs"
import { useMemo } from "react"

import { Text } from "@/components/ui/text"
import { customersParsers } from "@/features/customers/parsers"
import { Customer } from "@/features/customers/queries"

import { CustomerCard } from "./customer-card"

function CustomersList({ customers }: { customers: Customer[] }) {
  const t = useTranslations("features.customers.CustomersList")

  const [{ q }] = useQueryStates(customersParsers)

  const filteredCustomers = useMemo(() => {
    const query = q.trim().toLowerCase()
    if (query) {
      return customers.filter((row) =>
        [row.name, row.surname, row.businessName, row.phoneNumber]
          .filter(Boolean)
          .some((value) => value?.toLowerCase().includes(query))
      )
    }
    return customers
  }, [customers, q])

  return (
    <div className="flex w-7xl max-w-full grow flex-col gap-4 p-4">
      {filteredCustomers.length === 0 ? (
        <div className="flex grow flex-col items-center justify-center gap-4">
          <MessageCircle className="text-muted-foreground size-10" />
          <Text tone="muted" variant="lead">
            {t("noResults")}
          </Text>
        </div>
      ) : (
        <ol className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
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
