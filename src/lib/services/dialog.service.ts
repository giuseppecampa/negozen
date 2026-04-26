export type DialogOptions = {
  description?: string
  id: string
  resolve: (value: boolean) => void
  title?: string
  titleCancel?: string
  titleConfirm?: string
}

type DialogCallbackOptions = Pick<
  DialogOptions,
  "description" | "title" | "titleCancel" | "titleConfirm"
>

let globalOpenDialog: ((options: DialogOptions) => void) | null = null

export function registerDialog(fn: typeof globalOpenDialog) {
  globalOpenDialog = fn
}

export const dialog = {
  confirm: (options: DialogCallbackOptions) => {
    if (!globalOpenDialog) {
      throw new Error("DialogProvider not mounted")
    }
    return new Promise<boolean>((resolve) => {
      globalOpenDialog?.({
        id: crypto.randomUUID(),
        titleCancel: "components.Dialog.confirm.titleCancel",
        titleConfirm: "components.Dialog.confirm.titleConfirm",
        ...options,
        resolve,
      })
    })
  },
  error: (options: DialogCallbackOptions) => {
    if (!globalOpenDialog) {
      throw new Error("DialogProvider not mounted")
    }
    return new Promise<boolean>((resolve) => {
      globalOpenDialog?.({
        description: "components.Dialog.error.description",
        id: crypto.randomUUID(),
        title: "components.Dialog.error.title",
        titleConfirm: "components.Dialog.error.titleConfirm",
        ...options,
        resolve,
      })
    })
  },
}
