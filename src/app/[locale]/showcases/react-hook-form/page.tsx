"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect, useTransition } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import * as z from "zod"

import { FormInputDate } from "@/components/input/input-date"
import { FormInputPassword } from "@/components/input/input-password"
import { FormInputSelect } from "@/components/input/input-select"
import { FormInputSwitch } from "@/components/input/input-switch"
import { FormInputText } from "@/components/input/input-text"
import { FormInputTextarea } from "@/components/input/input-textarea"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Field, FieldGroup, FieldSet } from "@/components/ui/field"
import { InputGroupText } from "@/components/ui/input-group"
import { hasKeys, sleep } from "@/utils/basic.utils"

const languageOptions = [
  { label: "English", value: "en" },
  { label: "Spanish", value: "es" },
  { label: "French", value: "fr" },
  { label: "German", value: "de" },
  { label: "Italian", value: "it" },
  { label: "Chinese", value: "zh" },
  { label: "Japanese", value: "ja" },
]

const formSchema = z.object({
  description: z
    .string()
    .min(20, "Description must be at least 20 characters.")
    .max(100, "Description must be at most 100 characters."),
  isAdmin: z.boolean().refine((value) => value, {
    message: "You must be an admin to submit a bug report.",
  }),
  language: z.array(z.string()).min(1, { message: "You must select at least one language." }),
  password: z.string().min(8, "Password must be at least 8 characters."),
  reportDate: z
    .date({ message: "Date is required" })
    .min(new Date("1900-01-01"), { error: "Too old!" })
    .max(new Date(), { error: "Too young!" }),
  title: z
    .string()
    .min(5, "Bug title must be at least 5 characters.")
    .max(32, "Bug title must be at most 32 characters."),
})

const defaultValues = {
  description: "",
  isAdmin: false,
  language: [],
  password: "",
  reportDate: undefined,
  title: "",
}

export default function () {
  const [areInitialValuesLoading, startTransition] = useTransition()

  const form = useForm<z.infer<typeof formSchema>>({
    defaultValues,
    resolver: zodResolver(formSchema),
  })

  async function getInitialValues() {
    await sleep(3000)
    return {
      description: "Lorem ipsum dolor sit amet consectetur adipisicing elit. Quisquam, quos.",
      isAdmin: true,
      language: ["it"],
      password: "password",
      reportDate: undefined,
      title: "Colors not working on Safari",
    }
  }

  async function uploadForm() {
    await sleep(3000)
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

  useEffect(() => {
    startTransition(async () => {
      form.reset(await getInitialValues())
    })
  }, [])

  return (
    <div className="flex flex-col flex-wrap justify-center p-4 sm:items-center">
      <FieldSet aria-busy={areInitialValuesLoading} className="contents">
        <form className="contents" onSubmit={form.handleSubmit(onSubmit)}>
          <Card className="w-full sm:max-w-4xl">
            <CardHeader>
              <CardTitle>{"Bug Report"}</CardTitle>
              <CardDescription>
                {"Help us improve by reporting bugs you encounter."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FieldGroup className="grid gap-x-6 gap-y-4 md:grid-cols-3">
                <FormInputText
                  className="col-span-full"
                  control={form.control}
                  label="Bug Title"
                  name="title"
                  placeholder="Login button not working on mobile"
                  required
                />
                <FormInputTextarea
                  addons={[
                    {
                      align: "block-end",
                      children: (
                        <InputGroupText className="tabular-nums">
                          {`${form.watch("description").length}/100 characters`}
                        </InputGroupText>
                      ),
                    },
                  ]}
                  className="col-span-full"
                  control={form.control}
                  label="Description"
                  name="description"
                  placeholder="I'm having an issue with the login button on mobile."
                  required
                />
                <FormInputDate
                  control={form.control}
                  isRequired
                  label="Report Date"
                  name="reportDate"
                />
                <FormInputPassword
                  control={form.control}
                  label="Password"
                  name="password"
                  placeholder="Enter your password"
                  required
                />
                <FormInputSelect
                  control={form.control}
                  isRequired
                  label="Language"
                  name="language"
                  options={languageOptions}
                />
                <FormInputSwitch
                  className="col-span-full"
                  control={form.control}
                  label="Are you an admin?"
                  name="isAdmin"
                  required
                />
              </FieldGroup>
            </CardContent>
            <CardFooter>
              <Field orientation="responsive">
                <Button onClick={() => form.reset()} type="button" variant="destructive">
                  {"Reset"}
                </Button>
                <Button disabled={hasKeys(form.formState.errors)} type="submit">
                  {"Submit"}
                </Button>
              </Field>
            </CardFooter>
          </Card>
        </form>
      </FieldSet>
    </div>
  )
}
