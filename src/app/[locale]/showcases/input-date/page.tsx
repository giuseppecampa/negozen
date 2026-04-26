"use client"

import { useState } from "react"

import { InputDate } from "@/components/input/input-date"

export default function () {
  const [date1, setDate1] = useState<Date>()
  const [date2, setDate2] = useState<Date | undefined>(new Date("2000-01-10"))
  const [date3, setDate3] = useState<Date | undefined>(new Date("2000-01-10"))
  return (
    <div className="mx-auto flex w-80 max-w-full flex-col flex-wrap items-center justify-center gap-4 p-4">
      <InputDate
        disabled={[{ after: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), before: new Date() }]}
        errors={date1 ? undefined : [{ message: "Date is required" }]}
        isRequired
        label="Without default"
        onChangeValue={setDate1}
        value={date1}
      />
      <InputDate label="With default" onChangeValue={setDate2} value={date2} />
      <InputDate isDisabled label="Disabled" onChangeValue={setDate3} value={date3} />
    </div>
  )
}
