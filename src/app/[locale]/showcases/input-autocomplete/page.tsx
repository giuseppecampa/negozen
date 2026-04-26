"use client"

import { useState } from "react"

import { InputAutocomplete } from "@/components/input/input-autocomplete"

const fruitSuggestions = [
  { label: "Apple", value: "apple" },
  { label: "Banana", value: "banana" },
  { label: "Cherry", value: "cherry" },
  { label: "Date", value: "date" },
  { label: "Elderberry", value: "elderberry" },
  { label: "Fig", value: "fig" },
  { label: "Grape", value: "grape" },
  { label: "Honeydew", value: "honeydew" },
  { label: "Kiwi", value: "kiwi" },
  { label: "Lemon", value: "lemon" },
  { label: "Lime", value: "lime" },
  { label: "Mango", value: "mango" },
  { label: "Melon", value: "melon" },
  { label: "Nectarine", value: "nectarine" },
  { label: "Orange", value: "orange" },
  { label: "Papaya", value: "papaya" },
  { label: "Pear", value: "pear" },
  { label: "Pineapple", value: "pineapple" },
  { label: "Plum", value: "plum" },
  { label: "Pomegranate", value: "pomegranate" },
  { label: "Raspberry", value: "raspberry" },
  { label: "Strawberry", value: "strawberry" },
  { label: "Watermelon", value: "watermelon" },
]

export default function () {
  const [selectedFruit1, setSelectedFruit1] = useState("")
  const [selectedFruit2, setSelectedFruit2] = useState(fruitSuggestions[2].label)
  const [selectedFruit3, setSelectedFruit3] = useState(fruitSuggestions[0].label)
  return (
    <div className="mx-auto flex w-80 max-w-full flex-col flex-wrap items-center justify-center gap-4 p-4">
      <InputAutocomplete
        errors={selectedFruit1 ? undefined : [{ message: "Fruit is required" }]}
        isRequired
        label="Favorite Fruit"
        onChangeValue={setSelectedFruit1}
        suggestions={fruitSuggestions}
        value={selectedFruit1}
      />
      <InputAutocomplete
        label="Precompiled"
        onChangeValue={setSelectedFruit2}
        suggestions={fruitSuggestions}
        value={selectedFruit2}
      />
      <InputAutocomplete
        isDisabled
        label="Disabled"
        onChangeValue={setSelectedFruit3}
        suggestions={fruitSuggestions}
        value={selectedFruit3}
      />
    </div>
  )
}
