"use client"

import { Check, CreditCard, Mail, Search, Star } from "lucide-react"
import { useState } from "react"

import { InputPassword } from "@/components/input/input-password"
import { InputText } from "@/components/input/input-text"
import { InputTextarea } from "@/components/input/input-textarea"
import { InputGroupText } from "@/components/ui/input-group"

export default function () {
  const [search, setSearch] = useState("")
  const [cardNumber, setCardNumber] = useState("")
  const [message, setMessage] = useState("")
  return (
    <div className="mx-auto flex w-80 max-w-full flex-col flex-wrap items-center justify-center gap-4 p-4">
      <InputText
        addons={[{ align: "inline-start", children: <Search /> }]}
        onChangeValue={setSearch}
        placeholder="Search..."
        value={search}
      />
      <InputText
        addons={[{ align: "inline-end", children: <Mail /> }]}
        defaultValue="test@test.com"
        disabled
        placeholder="Enter your email"
        type="email"
      />
      <InputText
        addons={[
          { align: "inline-start", children: <Star /> },
          { align: "inline-end", children: <Check /> },
          { align: "inline-end", children: <CreditCard /> },
        ]}
        errors={cardNumber.length > 0 ? undefined : [{ message: "Card number is required" }]}
        label="Card number"
        onChangeValue={setCardNumber}
        required
        value={cardNumber}
      />
      <InputText
        addons={[
          { align: "inline-start", children: <InputGroupText>$</InputGroupText> },
          { align: "inline-end", children: <InputGroupText>USD</InputGroupText> },
        ]}
        errors={null}
        placeholder="0.00"
      />
      <InputText
        addons={[
          { align: "inline-end", children: <InputGroupText>.com</InputGroupText> },
          { align: "inline-start", children: <InputGroupText>https://</InputGroupText> },
        ]}
        className="pl-0.5!"
        errors={null}
        placeholder="example.com"
      />
      <InputPassword errors={null} placeholder="Enter your password..." />
      <InputTextarea
        addons={[
          {
            align: "block-end",
            children: (
              <InputGroupText className="text-muted-foreground text-xs">
                {`${120 - message.length} characters left`}
              </InputGroupText>
            ),
          },
        ]}
        errors={null}
        onChangeValue={setMessage}
        placeholder="Enter your message..."
        value={message}
      />
    </div>
  )
}
