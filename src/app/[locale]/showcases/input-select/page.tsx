"use client"

import { useState } from "react"

import { InputSelect } from "@/components/input/input-select"

const frameworkOptions = [
  { label: "Next.js", value: "next.js" },
  { label: "SvelteKit", value: "sveltekit" },
  { label: "Nuxt.js", value: "nuxt.js" },
  { label: "Remix", value: "remix" },
  { label: "Astro", value: "astro" },
  { label: "Vue", value: "vue" },
  { label: "Angular", value: "angular" },
  { label: "Svelte", value: "svelte" },
  { label: "Solid", value: "solid" },
  { label: "Qwik", value: "qwik" },
  { label: "Blitz", value: "blitz" },
  { label: "C++", value: "c++" },
  { label: "Java", value: "java" },
  { label: "Python", value: "python" },
  { label: "Ruby", value: "ruby" },
  { label: "PHP", value: "php" },
  { label: "Go", value: "go" },
  { label: "Rust", value: "rust" },
  { label: "Swift", value: "swift" },
  { label: "Kotlin", value: "kotlin" },
  { label: "Scala", value: "scala" },
  { label: "TypeScript", value: "typescript" },
  { label: "JavaScript", value: "javascript" },
  { label: "HTML", value: "html" },
  { label: "CSS", value: "css" },
]

export default function () {
  const [selectedFrameworks1, setSelectedFrameworks1] = useState<string[]>([])
  const [selectedFrameworks2, setSelectedFrameworks2] = useState<string[]>([])
  const [selectedFrameworks3, setSelectedFrameworks3] = useState<string[]>([
    frameworkOptions[0].value,
  ])
  const [selectedFrameworks4, setSelectedFrameworks4] = useState<string[]>([])
  return (
    <div className="mx-auto flex w-80 max-w-full flex-col flex-wrap items-center justify-center gap-4 p-4">
      <InputSelect
        errors={
          selectedFrameworks1.length === 0 ? [{ message: "Framework is required" }] : undefined
        }
        isRequired
        label="Single Framework"
        onChangeValue={setSelectedFrameworks1}
        options={frameworkOptions}
        value={selectedFrameworks1}
      />
      <InputSelect
        isMultiple
        label="Multiple Frameworks"
        onChangeValue={setSelectedFrameworks2}
        options={frameworkOptions}
        value={selectedFrameworks2}
      />
      <InputSelect
        isDisabled
        isMultiple
        label="Disabled"
        onChangeValue={setSelectedFrameworks3}
        options={frameworkOptions}
        value={selectedFrameworks3}
      />
      <InputSelect
        isSearchable={false}
        label="Not Searchable"
        onChangeValue={setSelectedFrameworks4}
        options={frameworkOptions}
        value={selectedFrameworks4}
      />
    </div>
  )
}
