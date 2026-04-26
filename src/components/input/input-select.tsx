"use client"

import { Check, ChevronsUpDown } from "lucide-react"
import { useTranslations } from "next-intl"
import { useRef, useState } from "react"
import { Controller, FieldValues } from "react-hook-form"

import { FormInputProps, InputOption } from "@/components/input/types"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { InputGroupClearButton } from "@/components/ui/input-group"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { hasErrors } from "@/utils/input.utils"
import { cn } from "@/utils/tailwind.utils"

type InputSelectProps = {
  align?: React.ComponentProps<typeof PopoverContent>["align"]
  className?: string
  errors?: React.ComponentProps<typeof FieldError>["errors"]
  isDisabled?: boolean
  isMultiple?: boolean
  isRequired?: boolean
  isSearchable?: boolean
  label?: string | null
  onChangeValue?: React.Dispatch<React.SetStateAction<string[]>>
  options: InputOption[]
  Trigger?: React.ReactNode
  value?: string[]
} & Omit<React.ComponentProps<typeof CommandGroup>, "value">

function InputSelect({
  align = "start",
  className,
  errors,
  isDisabled,
  isMultiple,
  isRequired,
  options,
  isSearchable = options.length > 10,
  label,
  onChangeValue,
  Trigger,
  value = [],
  ...props
}: InputSelectProps) {
  const t = useTranslations("components.InputSelect")
  const [open, setOpen] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)
  return (
    <Field className={className}>
      <FieldLabel aria-disabled={isDisabled} aria-required={isRequired} htmlFor={props.id}>
        {label}
      </FieldLabel>
      <Popover onOpenChange={setOpen} open={open}>
        <PopoverTrigger asChild>
          {Trigger || (
            <Button
              aria-expanded={open}
              aria-invalid={hasErrors(errors)}
              className={cn({ "text-primary/70": value.length === 0 })}
              disabled={isDisabled}
              ref={buttonRef}
              role="combobox"
              variant="input"
            >
              <p className="truncate">
                {value.length > 0
                  ? value.map((v) => options.find((option) => option.value === v)?.label).join(", ")
                  : t("placeholder")}
              </p>
              <div className="flex items-center gap-2">
                {value.length > 0 && (
                  <InputGroupClearButton asSpan onClick={() => onChangeValue?.([])} />
                )}
                <ChevronsUpDown />
              </div>
            </Button>
          )}
        </PopoverTrigger>
        <PopoverContent
          align={align}
          className={cn(
            "bg-transparent! p-0",
            Trigger ? "w-fit" : "w-(--radix-popover-trigger-width)"
          )}
        >
          <Command>
            {isSearchable && <CommandInput className="h-9" placeholder={t("placeholderSearch")} />}
            <CommandList>
              <CommandEmpty>{t("noOptions")}</CommandEmpty>
              <CommandGroup {...props}>
                {options.map((option) => (
                  <CommandItem
                    key={option.value}
                    onSelect={() => {
                      onChangeValue?.(
                        value.includes(option.value)
                          ? value.filter((v) => v !== option.value)
                          : isMultiple
                            ? [...value, option.value]
                            : [option.value]
                      )
                    }}
                    value={option.value}
                  >
                    {option.label}
                    <Check
                      className={cn(
                        "ml-auto",
                        value.includes(option.value) ? "opacity-100" : "opacity-0"
                      )}
                    />
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      <FieldError errors={errors} />
    </Field>
  )
}

function FormInputSelect<
  TFieldValues extends FieldValues = FieldValues,
  TTransformedValues extends FieldValues = TFieldValues,
>({
  control,
  name,
  id = name,
  ...props
}: FormInputProps<TFieldValues, TTransformedValues> & InputSelectProps) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <InputSelect
          errors={[fieldState.error]}
          id={id}
          onChangeValue={field.onChange}
          {...field}
          {...props}
        />
      )}
    />
  )
}

export { FormInputSelect, InputSelect }
