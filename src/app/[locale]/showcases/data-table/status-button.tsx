"use client"

import { useQueryStates } from "nuqs"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { dataTableParsers } from "@/components/ui/data-table.parsers"

export function StatusButton(props: React.ComponentProps<typeof Button>) {
  const [queryStates] = useQueryStates(dataTableParsers)

  function showStatus() {
    toast.success("Table status", {
      description: JSON.stringify(queryStates),
      duration: 10000,
    })
  }

  return (
    <Button onClick={showStatus} size="sm" variant="outline" {...props}>
      {"Show Status"}
    </Button>
  )
}
