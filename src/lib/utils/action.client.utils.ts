export type ActionResult = { error?: string; success?: string }

export function checkActionResult(result?: ActionResult | void) {
  if (result?.error) {
    throw new Error(result.error)
  }
  return result?.success
}
