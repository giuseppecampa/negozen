import { useState } from "react"

export default function useBoolean(initialState = false) {
  const [state, setState_] = useState(initialState)

  const setState = {
    off: () => setState_(false),
    on: () => setState_(true),
    toggle: () => setState_((x) => !x),
  }

  return [state, setState] as const
}
