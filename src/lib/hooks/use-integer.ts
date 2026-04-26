import { useState } from "react"

export default function useInteger(initialState = 0) {
  const [state, setState_] = useState(initialState)

  function increment(offset = 1, maxThreshold = +Infinity) {
    setState_((prev) => {
      const next = prev + offset
      return next <= maxThreshold ? next : prev
    })
  }

  function decrement(offset = 1, minThreshold = -Infinity) {
    setState_((prev) => {
      const next = prev - offset
      return next >= minThreshold ? next : prev
    })
  }

  function reset() {
    setState_(initialState)
  }

  const setState = { decrement, increment, reset }

  return [state, setState] as const
}
