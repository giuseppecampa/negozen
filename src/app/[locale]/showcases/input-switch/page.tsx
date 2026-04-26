"use client"

import { useState } from "react"

import { InputSwitch } from "@/components/input/input-switch"

export default function () {
  const [isChecked1, setIsChecked1] = useState(false)
  const [isChecked2, setIsChecked2] = useState(true)
  const [isChecked3, setIsChecked3] = useState(false)
  const [isChecked4, setIsChecked4] = useState(true)
  const [isChecked5, setIsChecked5] = useState(false)
  return (
    <div className="flex flex-col gap-4 p-4">
      <InputSwitch
        checked={isChecked1}
        id="switch-1"
        label="Default unchecked"
        onCheckedChange={setIsChecked1}
      />
      <InputSwitch
        checked={isChecked2}
        id="switch-2"
        label="Default checked"
        onCheckedChange={setIsChecked2}
      />
      <InputSwitch
        checked={isChecked3}
        disabled
        id="switch-3"
        label="Disabled and unchecked"
        onCheckedChange={setIsChecked3}
      />
      <InputSwitch
        checked={isChecked4}
        disabled
        id="switch-4"
        label="Disabled and checked"
        onCheckedChange={setIsChecked4}
      />
      <InputSwitch
        checked={isChecked5}
        errors={isChecked5 ? undefined : [{ message: "You must agree to register" }]}
        id="switch-5"
        label="I agree to the terms and conditions"
        onCheckedChange={setIsChecked5}
        required
      />
    </div>
  )
}
