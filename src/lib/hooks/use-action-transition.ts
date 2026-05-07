import { useTransition } from "react"
import { toast } from "sonner"

import { checkActionResult } from "@/utils/action.client.utils"

type SuccessMessage<T> = string | ((result: T) => Promise<string | undefined> | string | undefined)

type RunOptions<T> = {
  error?: string | ((error: Error) => string)
  loading: string
  onSuccess?: (result: T) => Promise<void> | void
  redirect?: boolean
  success: SuccessMessage<T>
}

function isRedirectError(error: unknown) {
  return (
    error instanceof Error &&
    "digest" in error &&
    typeof (error as { digest: unknown }).digest === "string" &&
    (error as { digest: string }).digest.startsWith("NEXT_REDIRECT")
  )
}

function useActionTransition() {
  const [isPending, startTransition] = useTransition()

  function run<T>(fn: () => Promise<T>, options: RunOptions<T>) {
    startTransition(() => {
      const promise = (async () => {
        let result: T
        try {
          result = await fn()
        } catch (error) {
          if (isRedirectError(error)) {
            return undefined as T
          }
          throw error
        }
        checkActionResult(result as never)
        await options.onSuccess?.(result)
        if (options.redirect) {
          await new Promise<never>(() => {})
        }
        return result
      })()

      toast.promise(promise, {
        error: options.error ?? ((error: Error) => error.message),
        loading: options.loading,
        success: options.success,
      })
    })
  }

  return { isPending, run }
}

export { useActionTransition }
