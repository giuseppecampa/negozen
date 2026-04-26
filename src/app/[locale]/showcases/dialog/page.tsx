"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { DialogClose } from "@radix-ui/react-dialog"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import z from "zod"

import { FormInputText } from "@/components/input/input-text"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Field, FieldGroup, FieldSet } from "@/components/ui/field"
import { dialog } from "@/services/dialog.service"
import { hasKeys, sleep } from "@/utils/basic.utils"

const formSchema = z.object({
  name: z.string().min(1, "Name must be at least 2 characters."),
})

const defaultValues = {
  name: "Mark",
}

export default function () {
  const [open, setOpen] = useState(false)

  const form = useForm<z.infer<typeof formSchema>>({
    defaultValues,
    resolver: zodResolver(formSchema),
  })

  async function uploadForm() {
    await sleep(3000)
    setOpen(false)
    form.reset()
  }

  async function onSubmit(data: z.infer<typeof formSchema>) {
    await toast
      .promise(uploadForm, {
        error: "Failed to submit form",
        loading: "Submitting form...",
        success: (
          <>
            {"You submitted the following values:"}
            <pre className="bg-code text-code-foreground mt-2 w-[250px] overflow-x-auto rounded-md p-4">
              <code>{JSON.stringify(data, null, 2)}</code>
            </pre>
          </>
        ),
      })
      .unwrap()
  }

  return (
    <div className="mx-auto flex gap-4 p-4">
      <Dialog onOpenChange={setOpen} open={open}>
        <DialogTrigger asChild>
          <Button variant="outline">{"Open Dialog"}</Button>
        </DialogTrigger>
        <DialogContent
          className="sm:max-w-[425px]"
          isDisabled={form.formState.isSubmitting}
          isOutsideClickAllowed
        >
          <FieldSet className="contents">
            <DialogHeader>
              <DialogTitle>{"Edit profile"}</DialogTitle>
              <DialogDescription>
                {"Make changes to your profile here. Click save when you’re done."}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <FieldGroup>
                <FormInputText control={form.control} label="Name" name="name" required />
              </FieldGroup>
              <DialogFooter>
                <Field orientation="responsive">
                  <DialogClose asChild>
                    <Button variant="outline">{"Cancel"}</Button>
                  </DialogClose>
                  <Button disabled={hasKeys(form.formState.errors)} type="submit">
                    {"Save changes"}
                  </Button>
                </Field>
              </DialogFooter>
            </form>
          </FieldSet>
        </DialogContent>
      </Dialog>
      <Button
        onClick={async () => {
          await dialog.error({ title: "Ops!" })
          toast("Dialog viewed")
        }}
        variant="outline"
      >
        {"Open Alert Dialog"}
      </Button>
      <Button
        onClick={async () => {
          if (
            await dialog.confirm({
              description: "Are you sure you want to delete this item?",
              title: "Item deletion action",
            })
          ) {
            toast.success("Dialog confirmed")
          } else {
            toast.error("Dialog cancelled")
          }
        }}
        variant="outline"
      >
        {"Open Confirm Dialog"}
      </Button>
    </div>
  )
}
